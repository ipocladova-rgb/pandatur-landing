import type { FaqItem, Promotion, PromotionHotel, PromotionMedia, Review, SiteSettings } from "./types";

// ДЕМО-данные до подключения Supabase. Все тексты, цены, контакты и отзывы — заглушки.
// Даты строятся от «сейчас», чтобы демо всегда содержало активные и одну завершённую акцию.

const DAY = 24 * 60 * 60 * 1000;

/** Демо-фото со стока Unsplash (Unsplash License: бесплатно, в т. ч. для коммерции). Клиент заменит своими. */
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?w=2400&q=80`;
const at = (now: Date, days: number) => new Date(now.getTime() + days * DAY).toISOString();

export const demoSettings: SiteSettings = {
  phone: "+37300000000",
  viber_number: "+37300000000",
  whatsapp_number: "+37300000000",
  telegram_username: "sofatur_demo",
  office_address: {
    ro: "Chișinău, str. Exemplu 1 (adresă demo)",
    ru: "Кишинёв, ул. Пример 1 (демо-адрес)",
    en: "Chisinau, 1 Example St (demo address)",
  },
  office_lat: 47.0105,
  office_lng: 28.8638,
  working_hours: {
    ro: "Lu–Vi 9:00–19:00, Sâ 10:00–15:00",
    ru: "Пн–Пт 9:00–19:00, Сб 10:00–15:00",
    en: "Mon–Fri 9:00–19:00, Sat 10:00–15:00",
  },
  why_us: {
    ro: ["Punct demo: selecție personală a hotelului", "Punct demo: prețuri fără taxe ascunse", "Punct demo: suport pe toată durata călătoriei"],
    ru: ["Демо-пункт: подбор отеля под вас", "Демо-пункт: цены без скрытых доплат", "Демо-пункт: поддержка всю поездку"],
    en: ["Demo point: hotel picked for you", "Demo point: no hidden fees", "Demo point: support during the whole trip"],
  },
  years_on_market: null,
  license_number: null,
};

const demoText = { ro: "Text demonstrativ — clientul îl va înlocui.", ru: "Демо-текст — клиент заменит его в админке.", en: "Demo text — the client will replace it." };

export function demoPromotions(now: Date): Promotion[] {
  const common = {
    status: "published" as const,
    description: demoText,
    conditions: { ro: "Condiții demo.", ru: "Демо-условия.", en: "Demo conditions." },
    show_timer: true,
  };
  return [
    {
      ...common,
      id: "demo-1",
      slug: "demo-maldive",
      hero_image_path: unsplash("1698726654908-834d3a5330d8"),
      destination: { ro: "Maldive", ru: "Мальдивы", en: "Maldives" },
      title: { ro: "DEMO: Maldive, vile pe apă", ru: "ДЕМО: Мальдивы, виллы над водой", en: "DEMO: Maldives, overwater villas" },
      subtitle: {
        ro: "Lagună turcoaz, nisip alb și vilă cu ieșire direct în ocean",
        ru: "Бирюзовая лагуна, белый песок и вилла с выходом прямо в океан",
        en: "Turquoise lagoon, white sand and a villa that opens onto the ocean",
      },
      includes: {
        ro: ["Zbor din Chișinău cu escală", "Transfer cu hidroavionul", "Vilă pe apă, all inclusive", "Asigurare medicală"],
        ru: ["Перелёт из Кишинёва с пересадкой", "Трансфер на гидросамолёте", "Вилла над водой, всё включено", "Медицинская страховка"],
        en: ["Flight from Chisinau with a connection", "Seaplane transfer", "Overwater villa, all inclusive", "Medical insurance"],
      },
      price_from: null,
      currency: "EUR",
      starts_at: at(now, -10),
      ends_at: at(now, 45),
      seo_title: { ro: "DEMO Maldive", ru: "ДЕМО Мальдивы", en: "DEMO Maldives" },
      seo_description: { ro: "Ofertă demo", ru: "Демо-акция", en: "Demo offer" },
      sort_order: 0,
    },
    {
      ...common,
      id: "demo-2",
      slug: "demo-madeira",
      hero_image_path: unsplash("1628413283166-a7666966d26b"),
      destination: { ro: "Madeira", ru: "Мадейра", en: "Madeira" },
      title: { ro: "DEMO: Madeira, insula primăverii veșnice", ru: "ДЕМО: Мадейра, остров вечной весны", en: "DEMO: Madeira, island of eternal spring" },
      subtitle: {
        ro: "Stânci verzi, cascade în ocean și trasee levada",
        ru: "Зелёные скалы, водопады в океан и тропы вдоль левад",
        en: "Green cliffs, waterfalls into the ocean and levada trails",
      },
      includes: {
        ro: ["Zbor", "Transfer", "Hotel cu vedere la ocean", "Excursie levada"],
        ru: ["Перелёт", "Трансфер", "Отель с видом на океан", "Экскурсия по леваде"],
        en: ["Flight", "Transfer", "Ocean-view hotel", "Levada hike"],
      },
      price_from: null,
      currency: "EUR",
      starts_at: at(now, -30),
      ends_at: null,
      show_timer: false,
      seo_title: { ro: "DEMO Madeira", ru: "ДЕМО Мадейра", en: "DEMO Madeira" },
      seo_description: { ro: "Ofertă demo", ru: "Демо-акция", en: "Demo offer" },
      sort_order: 1,
    },
    {
      ...common,
      id: "demo-3",
      slug: "demo-grecia-vara",
      hero_image_path: unsplash("1613395877344-13d4a8e0d49e"),
      destination: { ro: "Grecia", ru: "Греция", en: "Greece" },
      title: { ro: "DEMO: Grecia, ofertă încheiată", ru: "ДЕМО: Греция, завершённая акция", en: "DEMO: Greece, ended offer" },
      subtitle: { ro: "Exemplu de ofertă expirată", ru: "Пример завершившейся акции", en: "Example of an expired offer" },
      includes: { ro: ["Zbor", "Hotel"], ru: ["Перелёт", "Отель"], en: ["Flight", "Hotel"] },
      price_from: null,
      currency: "EUR",
      starts_at: at(now, -60),
      ends_at: at(now, -1),
      seo_title: { ro: "DEMO Grecia", ru: "ДЕМО Греция", en: "DEMO Greece" },
      seo_description: { ro: "Ofertă demo", ru: "Демо-акция", en: "Demo offer" },
      sort_order: 2,
    },
  ];
}

// Фото галерей: [id фото Unsplash, подпись ru/ro/en]
const gallery: Record<string, [string, string, string, string][]> = {
  "demo-1": [
    ["1590523277543-a94d2e4eb00b", "Виллы над лагуной", "Vile deasupra lagunei", "Villas over the lagoon"],
    ["1759676015346-a2ea5f4a3caa", "Прозрачная бирюзовая вода", "Apă turcoaz cristalină", "Crystal-clear turquoise water"],
    ["1602002418816-5c0aeef426aa", "Шезлонги под пальмами", "Șezlonguri sub palmieri", "Loungers under palm trees"],
    ["1758717152007-6a2eb7299409", "Причал к виллам", "Ponton spre vile", "Jetty to the villas"],
  ],
  "demo-2": [
    ["1757440156760-8880058ce691", "Зелёные скалы и океан", "Stânci verzi și ocean", "Green cliffs and ocean"],
    ["1762029198761-aeff595ad71f", "Цветы над облаками", "Flori deasupra norilor", "Flowers above the clouds"],
    ["1689368696751-5f6539cdeb9d", "Городок на склоне", "Orășel pe deal", "Hillside town"],
    ["1748686856746-fc758ac9b4c7", "Побережье Мадейры", "Coasta Madeirei", "Madeira coastline"],
  ],
  "demo-3": [
    ["1580502304784-8985b7eb7260", "Закат в Ие", "Apus în Oia", "Sunset in Oia"],
    ["1678266561093-324802646fb2", "Голубые купола Санторини", "Cupolele albastre din Santorini", "Santorini blue domes"],
  ],
};

export const demoMedia: PromotionMedia[] = Object.entries(gallery).flatMap(([pid, photos]) =>
  photos.map(([photo, ru, ro, en], i) => ({
    id: `${pid}-m${i}`,
    promotion_id: pid,
    storage_path: unsplash(photo),
    alt: { ro, ru, en },
    sort_order: i,
  })),
);

const hotelPhotos = [
  "1618773928121-c32242e63f39",
  "1611892440504-42a792e24d32",
  "1775152928511-a18ed5197827",
  "1551882547-ff40c63fe5fa",
];

export const demoHotels: PromotionHotel[] = ["demo-1", "demo-2"].flatMap((pid, p) =>
  [5, 4].map((stars, i) => ({
    id: `${pid}-h${i}`,
    promotion_id: pid,
    name: `Demo Hotel ${i + 1}`,
    stars,
    location: { ro: "Locație demo", ru: "Демо-локация", en: "Demo location" },
    description: demoText,
    price_from: null,
    image_path: unsplash(hotelPhotos[p * 2 + i]),
    sort_order: i,
  })),
);

export const demoFaq: FaqItem[] = [
  {
    id: "faq-1",
    promotion_id: null,
    question: { ro: "Întrebare demo: cum rezerv?", ru: "Демо-вопрос: как забронировать?", en: "Demo question: how do I book?" },
    answer: { ro: "Răspuns demo.", ru: "Демо-ответ.", en: "Demo answer." },
    sort_order: 0,
  },
  {
    id: "faq-2",
    promotion_id: null,
    question: { ro: "Întrebare demo: plata în rate?", ru: "Демо-вопрос: можно ли в рассрочку?", en: "Demo question: can I pay in instalments?" },
    answer: { ro: "Răspuns demo.", ru: "Демо-ответ.", en: "Demo answer." },
    sort_order: 1,
  },
  {
    id: "faq-3",
    promotion_id: "demo-1",
    question: { ro: "Întrebare demo despre această ofertă?", ru: "Демо-вопрос по этой акции?", en: "Demo question about this offer?" },
    answer: { ro: "Răspuns demo.", ru: "Демо-ответ.", en: "Demo answer." },
    sort_order: 0,
  },
];

// Заглушки отзывов: явно помечены, реальные отзывы даёт клиент.
export const demoReviews: Review[] = [1, 2, 3].map((n) => ({
  id: `review-${n}`,
  author_name: `Демо-отзыв ${n}`,
  text: "Отзыв-заглушка. Здесь будет настоящий отзыв клиента агентства.",
  trip_label: null,
  rating: null,
  sort_order: n,
}));
