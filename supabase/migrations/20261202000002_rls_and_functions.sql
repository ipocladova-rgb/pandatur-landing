-- RLS, роль admin, серверные функции очереди.
-- Принцип: anon читает только опубликованное; заявки и уведомления пишет только сервер (service role).

-- ---------- Роль admin ----------
-- Роль хранится в app_metadata (пользователь сам изменить её не может; ставится через service role).
create or replace function is_admin() returns boolean
language sql stable as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
$$;

-- ---------- Включаем RLS везде ----------
alter table promotions enable row level security;
alter table promotion_media enable row level security;
alter table promotion_hotels enable row level security;
alter table faq_items enable row level security;
alter table reviews enable row level security;
alter table site_settings enable row level security;
alter table leads enable row level security;
alter table notification_recipients enable row level security;
alter table notification_jobs enable row level security;

-- ---------- Публичное чтение ----------
create policy "public read published promotions" on promotions
  for select to anon, authenticated using (status = 'published');

create policy "public read media of published" on promotion_media
  for select to anon, authenticated
  using (exists (select 1 from promotions p where p.id = promotion_id and p.status = 'published'));

create policy "public read hotels of published" on promotion_hotels
  for select to anon, authenticated
  using (exists (select 1 from promotions p where p.id = promotion_id and p.status = 'published'));

create policy "public read published faq" on faq_items
  for select to anon, authenticated
  using (
    is_published
    and (promotion_id is null
         or exists (select 1 from promotions p where p.id = promotion_id and p.status = 'published'))
  );

create policy "public read published reviews" on reviews
  for select to anon, authenticated using (is_published);

create policy "public read site settings" on site_settings
  for select to anon, authenticated using (true);

-- ---------- Админ: полный доступ ----------
create policy "admin all promotions" on promotions for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin all media" on promotion_media for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin all hotels" on promotion_hotels for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin all faq" on faq_items for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin all reviews" on reviews for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin all settings" on site_settings for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin all leads" on leads for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin all recipients" on notification_recipients for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin all jobs" on notification_jobs for all to authenticated using (is_admin()) with check (is_admin());
-- leads / notification_*: для anon политик нет — доступ закрыт.

-- ---------- Создание заявки (атомарно: заявка + задания на уведомления) ----------
-- Вызывается только сервером (service role) после проверки формы и Turnstile.
-- Возвращает id заявки и признак дубля. Лимит частоты и дедуп — здесь же, под одной транзакцией.
create or replace function create_lead(p jsonb)
returns table (lead_id uuid, is_duplicate boolean, rate_limited boolean)
language plpgsql security definer set search_path = public as $$
declare
  v_promotion_id uuid := nullif(p ->> 'promotion_id', '')::uuid;
  v_phone text := p ->> 'phone_e164';
  v_ip_hash text := p ->> 'ip_hash';
  v_existing uuid;
  v_id uuid;
begin
  -- Дубль: тот же телефон и та же акция за 10 минут → возвращаем существующую, уведомлений не создаём.
  select l.id into v_existing from leads l
   where l.phone_e164 = v_phone
     and l.promotion_id is not distinct from v_promotion_id
     and l.created_at > now() - interval '10 minutes'
   order by l.created_at desc limit 1;
  if v_existing is not null then
    return query select v_existing, true, false;
    return;
  end if;

  -- Лимит: не больше 3 заявок с одного IP-хэша за 10 минут.
  if v_ip_hash is not null and (
    select count(*) from leads l
     where l.ip_hash = v_ip_hash and l.created_at > now() - interval '10 minutes'
  ) >= 3 then
    return query select null::uuid, false, true;
    return;
  end if;

  insert into leads (
    promotion_id, promotion_slug_snapshot, name, phone_e164, preferred_channel, locale,
    utm_source, utm_medium, utm_campaign, utm_content, utm_term, gclid, fbclid, ttclid,
    referrer, landing_url, consent_given, consent_version, ip_hash, user_agent
  ) values (
    v_promotion_id, p ->> 'promotion_slug', p ->> 'name', v_phone,
    (p ->> 'preferred_channel')::contact_channel, p ->> 'locale',
    p ->> 'utm_source', p ->> 'utm_medium', p ->> 'utm_campaign', p ->> 'utm_content', p ->> 'utm_term',
    p ->> 'gclid', p ->> 'fbclid', p ->> 'ttclid', p ->> 'referrer', p ->> 'landing_url',
    coalesce((p ->> 'consent_given')::boolean, false), p ->> 'consent_version', v_ip_hash, p ->> 'user_agent'
  ) returning id into v_id;

  insert into notification_jobs (lead_id, recipient_id, channel)
  select v_id, r.id, r.channel from notification_recipients r where r.is_active;

  return query select v_id, false, false;
end $$;

-- ---------- Очередь уведомлений: забрать задания к отправке ----------
-- SKIP LOCKED не даёт двум воркерам (after() и cron) взять одно задание.
-- Забранные задания сдвигаются на 2 минуты вперёд — «аренда»; после отправки статус обновляет сервер.
create or replace function claim_notification_jobs(p_limit int default 20, p_lead_id uuid default null)
returns setof notification_jobs
language plpgsql security definer set search_path = public as $$
begin
  return query
  with due as (
    select j.id from notification_jobs j
     where j.status in ('pending', 'failed')
       and j.next_attempt_at <= now()
       and (p_lead_id is null or j.lead_id = p_lead_id)
     order by j.next_attempt_at
     limit p_limit
     for update skip locked
  )
  update notification_jobs j
     set next_attempt_at = now() + interval '2 minutes'
    from due where j.id = due.id
  returning j.*;
end $$;

-- Функции очереди — только для сервера.
revoke all on function create_lead(jsonb) from public, anon, authenticated;
revoke all on function claim_notification_jobs(int, uuid) from public, anon, authenticated;
grant execute on function create_lead(jsonb) to service_role;
grant execute on function claim_notification_jobs(int, uuid) to service_role;

-- ---------- Storage: фото акций ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('promo-media', 'promo-media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "admin insert promo-media" on storage.objects
  for insert to authenticated with check (bucket_id = 'promo-media' and is_admin());
create policy "admin update promo-media" on storage.objects
  for update to authenticated using (bucket_id = 'promo-media' and is_admin());
create policy "admin delete promo-media" on storage.objects
  for delete to authenticated using (bucket_id = 'promo-media' and is_admin());
-- Чтение: бакет публичный (файлы отдаются по публичному URL).
