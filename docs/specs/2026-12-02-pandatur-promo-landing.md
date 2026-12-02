# Промо-лендинг «Пандатур» — спецификация

Дата: 2026-12-02. Источник: discovery-интервью. Статус: согласовано.

## Кратко
Многоязычный (RO/RU/EN) рекламный мини-сайт турагентства «Пандатур» (Кишинёв) на отдельном домене клиента. Несколько акций одновременно, у каждой свой адрес `/{locale}/{slug}`. Трафик из Meta, Google, TikTok и органики. Посетитель оставляет заявку в короткой форме, пишет в мессенджер или звонит. Заявка сохраняется в Supabase с акцией и UTM и сразу уходит в Telegram, email, Viber и WhatsApp. Клиент сам ведёт акции и заявки в админке. Пиксели грузятся только после согласия.

## Проблема
- Основной сайт клиента не подходит для точечной рекламы; запуск новой кампании не должен требовать разработчика.
- Заявки должны доходить до менеджеров мгновенно и не теряться; нужно видеть акцию и источник.
- Персданные и пиксели — по закону Молдовы о персональных данных (№195/2024, по источникам действует с 23.08.2026; сверить с юристом).

## Критерии успеха
- Ни одной потерянной заявки; сбой канала уведомлений виден в админке и повторяется автоматически.
- Менеджер получает заявку хотя бы в один канал ≤ 1 мин.
- Клиент публикует новую акцию на трёх языках сам, ~30 мин при готовых текстах и фото.
- Конверсия по каждой акции и источнику (UTM, gclid, fbclid, ttclid); события GA4, Google Ads, Meta, TikTok.
- Lighthouse mobile Performance ≥ 90, LCP ≤ 2,5 с на 4G.

## Персоны
1. Семья с детьми — пляж, all inclusive, сравнивает цены; важны доверие, отзывы, FAQ.
2. Молодёжь и пары — решают быстро, с телефона, мессенджеры, визуал, таймер.
3. Сотрудник агентства (админ) — ведёт акции на трёх языках, разбирает заявки; общий вход.
4. Менеджер — получает уведомления и перезванивает.

## Путь пользователя
1. Клик по объявлению → `/{locale}/{slug}`; UTM и click-id сохраняются в `sessionStorage`.
2. Cookie-баннер; до согласия только необходимые cookie, пиксели заблокированы.
3. Первый экран: направление, цена «от», срок, таймер, CTA «Оставить заявку» (скролл к форме) + Viber/WhatsApp/Telegram/звонок.
4. Блоки: «Что входит», галерея/отели, «Почему мы» (годы, лицензия), отзывы, FAQ, форма, контакты + карта.
5. Форма: имя, телефон (+373 по умолчанию, любой международный), удобный канал (viber/whatsapp/telegram/call), обязательный чекбокс согласия со ссылкой на политику.
6. Успех: «Спасибо, менеджер свяжется с вами…» + кнопки мессенджеров, событие конверсии.
7. Завершённая акция: плашка «Акция завершилась», актуальные акции, та же форма; заявка привязывается к старой акции.
8. `/{locale}` — каталог активных акций.

### Ошибки
- Неверный телефон / пустое имя — ошибка в поле на языке страницы.
- Нет согласия — кнопка неактивна, подсказка.
- Turnstile не прошёл — «Не удалось проверить отправку, попробуйте ещё раз» + мессенджеры.
- Сеть/сервер — данные остаются в форме, «Не удалось отправить. Напишите нам…» + мессенджеры.
- Дубль (телефон + акция за 10 мин) — посетитель видит успех, дубль не создаётся, уведомления не повторяются.
- Черновик / несуществующая акция — 404 на языке со ссылкой на каталог.
- Админка: неверный пароль; фото > 10 МБ; публикация без всех языков блокируется с перечнем полей.

## Функциональные требования

### P0
1. Языки ro (по умолчанию), ru, en; переключатель сохраняет текущую акцию.
2. Каталог активных акций `/{locale}`.
3. Страница акции со всеми блоками (первый экран, таймер, что входит, галерея/отели, почему мы, отзывы, FAQ общий и по акции, форма, мессенджеры, звонок, контакты, карта).
4. Состояние «акция завершилась».
5. Кнопки мессенджеров с текстом про акцию: `viber://chat?number=…`, `https://wa.me/…?text=…`, `https://t.me/…`, `tel:`.
6. Форма заявки с валидацией на клиенте и сервере.
7. В заявке: акция, язык, UTM, click-id, referrer, URL, факт/время/версия согласия.
8. Антиспам: Turnstile, поле-ловушка, ≤ 3 заявок с IP-хэша за 10 мин, дедуп.
9. Уведомления: Telegram-бот в группу, email (Resend), Viber-бот подписанным менеджерам, WhatsApp Cloud API шаблоном `new_lead`.
10. Очередь уведомлений, независимые каналы, ретраи.
11. Cookie-баннер (необходимые / аналитика / маркетинг), Google Consent Mode v2 по умолчанию denied; Meta и TikTok только после согласия на «маркетинг»; изменить выбор — ссылка в футере.
12. Политика конфиденциальности и cookie на 3 языках (черновик Claude, проверка юристом клиента).
13. GA4, Google Ads, Meta Pixel, TikTok Pixel; события `view_promo`, `click_messenger`, `click_call`, `form_start`, `generate_lead` / `Lead` / `SubmitForm`.
14. Админка `/admin`: один общий вход (Supabase Auth email+пароль), регистрация выключена.
15. Акции: CRUD, архив; вкладки RO/RU/EN с индикатором заполненности; фото; slug латиницей из RO-заголовка, редактируемый, с предупреждением при изменении у опубликованной; даты в Europe/Chisinau; цена «от» + валюта EUR/MDL/USD.
16. Общий контент: почему мы, отзывы, общий FAQ, контакты, мессенджеры, адрес и координаты, часы работы.
17. Заявки: фильтры (статус, акция, utm_source, utm_campaign, период), статус новая/в работе/закрыта, заметка, CSV (UTF-8 BOM), удаление по запросу субъекта.
18. Уведомления в админке: получатели по каналам, журнал сбоев с «повторить», «тестовое уведомление».
19. On-demand revalidation публичных страниц после сохранения.
20. SEO: metadata и OG по языкам, hreflang, sitemap.xml, robots.txt.

### P1
Предпросмотр черновика; дубль акции; дашборд заявок по акциям/источникам; определение языка по `Accept-Language` для `/`; автоудаление/обезличивание заявок по сроку (24 мес по умолчанию, подтверждает юрист).

### P2
Meta Conversions API, TikTok Events API; отдельные аккаунты сотрудников и журнал изменений; сравнение отелей.

## Архитектура

### Стек
Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4. i18n — встроенный механизм Next (`app/[lang]`, `next/root-params`, словари `messages/*.json`). `react-hook-form` + `zod` (общие схемы), `libphonenumber-js` (E.164). Supabase (Postgres, Auth, Storage; EU, Франкфурт) через `@supabase/ssr`. Resend, Cloudflare Turnstile, Vercel Cron. Vercel Pro (Hobby не для коммерции).

### Модель данных
Переводимые поля — `jsonb {"ro","ru","en"}`. Схема — `supabase/migrations/`.

| Таблица | Ключевые поля |
|---|---|
| `promotions` | id, slug unique, status draft/published/archived, destination, title, subtitle, description, includes, conditions (jsonb), price_from, currency, starts_at, ends_at, show_timer, hero_image_path, seo_title, seo_description, sort_order |
| `promotion_media` | promotion_id (cascade), storage_path, alt jsonb, sort_order |
| `promotion_hotels` | promotion_id (cascade), name, stars, location jsonb, description jsonb, price_from, image_path, sort_order |
| `faq_items` | promotion_id null = общий, question, answer (jsonb), sort_order, is_published |
| `reviews` | author_name, text, trip_label jsonb, rating, photo_path, is_published, sort_order |
| `site_settings` | одна строка: phone, viber_number, whatsapp_number, telegram_username, office_address, office_lat/lng, working_hours, why_us, years_on_market, license_number, company_legal |
| `leads` | promotion_id (set null), promotion_slug_snapshot, name, phone_e164, preferred_channel, locale, status, manager_note, utm_*, gclid, fbclid, ttclid, referrer, landing_url, consent_given, consent_version, consent_at, ip_hash, user_agent |
| `notification_recipients` | channel, address, label, is_active |
| `notification_jobs` | lead_id (cascade), recipient_id, channel, status pending/sent/failed/dead, attempts, next_attempt_at, last_error, sent_at |

RLS на всех таблицах. `anon` — чтение только опубликованного; `leads` и `notification_*` закрыты, запись только сервером (service role). `is_admin()` по `app_metadata.role = 'admin'` — полный доступ. Storage `promo-media`: публичное чтение, запись admin, jpeg/png/webp ≤ 10 МБ.

### Роуты
- Публичные: `/` → `/ro`; `/{lang}`; `/{lang}/{slug}`; `/{lang}/privacy`; `/{lang}/cookies`; 404.
- Админка: `/admin/login`, `/admin`, `/admin/promotions[/new|/[id]]`, `/admin/leads`, `/admin/content`, `/admin/notifications`.
- API: `POST /api/leads`; `GET /api/cron/notifications` (CRON_SECRET); `POST /api/viber/webhook`; `POST /api/whatsapp/webhook`; `GET /api/admin/leads.csv`.

### Уведомления
1. `POST /api/leads` атомарно создаёт заявку и задания на каждого активного получателя; ответ посетителю ≤ 2 с.
2. Сразу после ответа `after()` пытается отправить.
3. Ретраи 1 мин / 5 мин / 15 мин / 1 ч / 3 ч; после 6 попыток `dead` + алерт в живые каналы. Cron раз в минуту, `FOR UPDATE SKIP LOCKED`.
4. Текст: имя, телефон, канал, акция, язык, utm_source/utm_campaign, ссылка в админку.
5. Каналы: Telegram `sendMessage`; Resend с `noreply@<домен>` (SPF/DKIM); Viber REST Bot API (€100/мес + сообщения); WhatsApp Cloud API, utility-шаблон `new_lead`, верифицированный Meta Business.

### Безопасность
Секреты только в env Vercel (service role, токены ботов, Resend, Turnstile secret, CRON_SECRET, соль IP). Подписи webhook: Viber `X-Viber-Content-Signature`, WhatsApp `X-Hub-Signature-256`. Минимум персданных, IP только хэшем, EU-регион, удаление по запросу, версия согласия в заявке.

## Нефункциональные
Mobile-first, Lighthouse ≥ 90, LCP ≤ 2,5 с, CLS ≤ 0,1; WCAG 2.1 AA (база); заявка сохраняется при недоступности всех каналов. Расходы (уточнить): Vercel Pro ~$20/мес, Supabase Pro ~$25/мес, Resend free, Viber €100/мес + сообщения, WhatsApp поштучно, домен.

## Вне рамок
Онлайн-оплата и бронирование, поиск туров и API туроператоров, кабинеты туристов, блог, внешняя CRM, онлайн-чат, изменения основного сайта.

## Аккаунты
Домен, Meta/WhatsApp, Viber, Telegram-бот — на клиента. Vercel, Supabase, Resend — на разработчика (с обслуживанием).

## Что нужно от клиента
Логотип, цвета, шрифты; фото с правами; тексты RO/RU/EN; реквизиты (юрлицо, IDNO, адрес, лицензия, ответственный за данные); домен и DNS; Meta Business + номер WhatsApp + шаблон; Viber-бот; получатели уведомлений; ID GA4/Ads/Meta/TikTok; телефоны, адрес, координаты, часы.

## Открытые вопросы
1. Telegram-бот создаётся с аккаунта агентства — подтвердить.
2. Язык админки — русский?
3. Срок хранения заявок (24 мес?), действие закона 195/2024, регистрация оператора данных.
4. Целевая конверсия и бюджет рекламы.
5. Кто пишет и вычитывает переводы RO/EN.
6. Текущие условия Viber в Молдове.
7. Номер для WhatsApp Cloud API (отдельный или миграция).
8. Доступ клиента к Vercel/Supabase/Resend и порядок передачи.

## Этапы
1. Основа: git, Next.js, i18n, миграции, RLS, seed.
2. Публичная часть на seed-данных.
3. Заявки + очередь + Telegram/email.
4. Админка.
5. Согласие и аналитика, черновики политик.
6. Viber и WhatsApp.
7. Запуск: Vercel, домен, DNS, проверки.
