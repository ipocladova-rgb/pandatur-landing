-- Промо-лендинг «Sofa Tur»: схема данных.
-- Переводимые поля — jsonb вида {"ro": "...", "ru": "...", "en": "..."}.


-- ---------- Типы ----------
create type promotion_status as enum ('draft', 'published', 'archived');
create type currency_code as enum ('EUR', 'MDL', 'USD');
create type lead_status as enum ('new', 'in_progress', 'closed');
create type contact_channel as enum ('viber', 'whatsapp', 'telegram', 'call');
create type notification_channel as enum ('telegram', 'email', 'viber', 'whatsapp');
create type notification_job_status as enum ('pending', 'sent', 'failed', 'dead');

-- ---------- updated_at ----------
create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------- Акции ----------
create table promotions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  status promotion_status not null default 'draft',
  destination jsonb not null default '{}',
  title jsonb not null default '{}',
  subtitle jsonb not null default '{}',
  description jsonb not null default '{}',
  includes jsonb not null default '{}',       -- {"ro": ["...", "..."], ...}
  conditions jsonb not null default '{}',
  price_from numeric(10, 2) check (price_from >= 0),
  currency currency_code not null default 'EUR',
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  show_timer boolean not null default true,
  hero_image_path text,
  seo_title jsonb not null default '{}',
  seo_description jsonb not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at > starts_at)
);
create trigger promotions_updated_at before update on promotions
  for each row execute function set_updated_at();
create index promotions_status_idx on promotions (status, sort_order);

create table promotion_media (
  id uuid primary key default gen_random_uuid(),
  promotion_id uuid not null references promotions (id) on delete cascade,
  storage_path text not null,
  alt jsonb not null default '{}',
  sort_order int not null default 0
);
create index promotion_media_promotion_idx on promotion_media (promotion_id, sort_order);

create table promotion_hotels (
  id uuid primary key default gen_random_uuid(),
  promotion_id uuid not null references promotions (id) on delete cascade,
  name text not null,
  stars smallint check (stars between 1 and 5),
  location jsonb not null default '{}',
  description jsonb not null default '{}',
  price_from numeric(10, 2) check (price_from >= 0),
  image_path text,
  sort_order int not null default 0
);
create index promotion_hotels_promotion_idx on promotion_hotels (promotion_id, sort_order);

-- ---------- Общий контент ----------
create table faq_items (
  id uuid primary key default gen_random_uuid(),
  promotion_id uuid references promotions (id) on delete cascade, -- null = общий FAQ
  question jsonb not null default '{}',
  answer jsonb not null default '{}',
  sort_order int not null default 0,
  is_published boolean not null default true
);
create index faq_items_promotion_idx on faq_items (promotion_id, sort_order);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  text text not null,                 -- на языке оригинала
  trip_label jsonb,
  rating smallint check (rating between 1 and 5),
  photo_path text,
  is_published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Одна строка настроек сайта.
create table site_settings (
  id boolean primary key default true check (id),
  phone text,
  viber_number text,
  whatsapp_number text,
  telegram_username text,
  office_address jsonb not null default '{}',
  office_lat double precision,
  office_lng double precision,
  working_hours jsonb not null default '{}',
  why_us jsonb not null default '{}',      -- {"ro": ["...", ...], ...}
  years_on_market int,
  license_number text,
  company_legal jsonb not null default '{}', -- юрлицо, IDNO, адрес — для политики
  updated_at timestamptz not null default now()
);
create trigger site_settings_updated_at before update on site_settings
  for each row execute function set_updated_at();

-- ---------- Заявки ----------
create table leads (
  id uuid primary key default gen_random_uuid(),
  promotion_id uuid references promotions (id) on delete set null,
  promotion_slug_snapshot text,
  name text not null check (char_length(name) between 1 and 100),
  phone_e164 text not null check (phone_e164 ~ '^\+[1-9][0-9]{6,14}$'),
  preferred_channel contact_channel not null,
  locale text not null check (locale in ('ro', 'ru', 'en')),
  status lead_status not null default 'new',
  manager_note text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  gclid text,
  fbclid text,
  ttclid text,
  referrer text,
  landing_url text,
  consent_given boolean not null check (consent_given),
  consent_version text not null,
  consent_at timestamptz not null default now(),
  ip_hash text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger leads_updated_at before update on leads
  for each row execute function set_updated_at();
create index leads_created_idx on leads (created_at desc);
create index leads_promotion_idx on leads (promotion_id);
create index leads_status_idx on leads (status);
create index leads_dedup_idx on leads (phone_e164, promotion_id, created_at);
create index leads_ip_rate_idx on leads (ip_hash, created_at);

-- ---------- Уведомления ----------
create table notification_recipients (
  id uuid primary key default gen_random_uuid(),
  channel notification_channel not null,
  address text not null,   -- chat_id / email / Viber user id / телефон E.164
  label text,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  unique (channel, address)
);

create table notification_jobs (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads (id) on delete cascade,
  recipient_id uuid references notification_recipients (id) on delete set null,
  channel notification_channel not null,
  status notification_job_status not null default 'pending',
  attempts int not null default 0,
  next_attempt_at timestamptz not null default now(),
  last_error text,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index notification_jobs_due_idx on notification_jobs (status, next_attempt_at);
create index notification_jobs_lead_idx on notification_jobs (lead_id);
