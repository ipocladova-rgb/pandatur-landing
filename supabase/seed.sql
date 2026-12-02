-- ДЕМО-данные для разработки. Все тексты, цены, контакты и отзывы — заглушки,
-- их заменяют реальными данными клиента через админку перед запуском.

insert into site_settings (
  id, phone, viber_number, whatsapp_number, telegram_username,
  office_address, office_lat, office_lng, working_hours, why_us, years_on_market, license_number, company_legal
) values (
  true, '+37300000000', '+37300000000', '+37300000000', 'pandatur_demo',
  '{"ro": "Chișinău, str. Exemplu 1 (adresă demo)", "ru": "Кишинёв, ул. Пример 1 (демо-адрес)", "en": "Chisinau, 1 Example St (demo address)"}',
  47.0105, 28.8638,
  '{"ro": "Lu–Vi 9:00–19:00, Sâ 10:00–15:00", "ru": "Пн–Пт 9:00–19:00, Сб 10:00–15:00", "en": "Mon–Fri 9:00–19:00, Sat 10:00–15:00"}',
  '{"ro": ["Punct demo: experiență", "Punct demo: prețuri transparente", "Punct demo: suport în călătorie"],
    "ru": ["Демо-пункт: опыт", "Демо-пункт: прозрачные цены", "Демо-пункт: поддержка в поездке"],
    "en": ["Demo point: experience", "Demo point: transparent prices", "Demo point: support during the trip"]}',
  null, null, '{}'
) on conflict (id) do nothing;

insert into promotions (
  slug, status, destination, title, subtitle, description, includes, conditions,
  price_from, currency, starts_at, ends_at, show_timer, seo_title, seo_description, sort_order
) values (
  'demo-turcia-2027', 'published',
  '{"ro": "Turcia", "ru": "Турция", "en": "Turkey"}',
  '{"ro": "DEMO: Turcia, rezervare timpurie 2027", "ru": "ДЕМО: Турция, раннее бронирование 2027", "en": "DEMO: Turkey, early booking 2027"}',
  '{"ro": "Ofertă demonstrativă", "ru": "Демонстрационная акция", "en": "Demo offer"}',
  '{"ro": "Text demonstrativ. Va fi înlocuit de client.", "ru": "Демо-текст. Клиент заменит его в админке.", "en": "Demo text. The client will replace it."}',
  '{"ro": ["Zbor", "Transfer", "Hotel all inclusive"], "ru": ["Перелёт", "Трансфер", "Отель всё включено"], "en": ["Flight", "Transfer", "All-inclusive hotel"]}',
  '{"ro": "Condiții demo.", "ru": "Демо-условия.", "en": "Demo conditions."}',
  0, 'EUR', now(), now() + interval '60 days', true,
  '{"ro": "DEMO Turcia 2027", "ru": "ДЕМО Турция 2027", "en": "DEMO Turkey 2027"}',
  '{"ro": "Ofertă demo", "ru": "Демо-акция", "en": "Demo offer"}',
  0
) on conflict (slug) do nothing;

insert into faq_items (promotion_id, question, answer, sort_order)
select null,
  '{"ro": "Întrebare demo?", "ru": "Демо-вопрос?", "en": "Demo question?"}',
  '{"ro": "Răspuns demo.", "ru": "Демо-ответ.", "en": "Demo answer."}',
  0
where not exists (select 1 from faq_items);
