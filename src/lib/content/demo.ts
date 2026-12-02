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
  telegram_username: "pandatur_demo",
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
      slug: "demo-turcia-2027",
      hero_image_path: unsplash("1672593657366-8219c888c243"),
      destination: { ro: "Turcia", ru: "Турция", en: "Turkey" },
      title: { ro: "DEMO: Turcia, rezervare timpurie 2027", ru: "ДЕМО: Турция, раннее бронирование 2027", en: "DEMO: Turkey, early booking 2027" },
      subtitle: { ro: "All inclusive, zbor din Chișinău", ru: "Всё включено, вылет из Кишинёва", en: "All inclusive, flight from Chisinau" },
      includes: {
        ro: ["Zbor Chișinău — Antalya", "Transfer aeroport — hotel", "Hotel all inclusive", "Asigurare medicală"],
        ru: ["Перелёт Кишинёв — Анталья", "Трансфер аэропорт — отель", "Отель «всё включено»", "Медицинская страховка"],
        en: ["Flight Chisinau — Antalya", "Airport — hotel transfer", "All-inclusive hotel", "Medical insurance"],
      },
      price_from: null,
      currency: "EUR",
      starts_at: at(now, -10),
      ends_at: at(now, 45),
      seo_title: { ro: "DEMO Turcia 2027", ru: "ДЕМО Турция 2027", en: "DEMO Turkey 2027" },
      seo_description: { ro: "Ofertă demo", ru: "Демо-акция", en: "Demo offer" },
      sort_order: 0,
    },
    {
      ...common,
      id: "demo-2",
      slug: "demo-egipt",
      hero_image_path: unsplash("1722264219947-725d4e20ef23"),
      destination: { ro: "Egipt", ru: "Египет", en: "Egypt" },
      title: { ro: "DEMO: Egipt, vacanță la mare", ru: "ДЕМО: Египет, отдых на море", en: "DEMO: Egypt, beach holiday" },
      subtitle: { ro: "Ofertă fără termen", ru: "Бессрочная акция", en: "No end date" },
      includes: {
        ro: ["Zbor", "Transfer", "Hotel"],
        ru: ["Перелёт", "Трансфер", "Отель"],
        en: ["Flight", "Transfer", "Hotel"],
      },
      price_from: null,
      currency: "EUR",
      starts_at: at(now, -30),
      ends_at: null,
      show_timer: false,
      seo_title: { ro: "DEMO Egipt", ru: "ДЕМО Египет", en: "DEMO Egypt" },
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
    ["1623718649591-311775a30c43", "Бассейн с пальмами", "Piscină cu palmieri", "Pool with palm trees"],
    ["1576696058573-12b47c49559e", "Отдых с детьми на пляже", "Vacanță cu copiii pe plajă", "Family time on the beach"],
    ["1610641818989-c2051b5e2cfd", "Территория отеля", "Teritoriul hotelului", "Hotel grounds"],
  ],
  "demo-2": [
    ["1627760444890-663d4c563a15", "Яхта в Красном море", "Iaht în Marea Roșie", "Yacht in the Red Sea"],
    ["1777715821806-0af9fbd5f3e6", "Коралловый риф", "Recif de corali", "Coral reef"],
    ["1551882547-ff40c63fe5fa", "Бассейн отеля", "Piscina hotelului", "Hotel pool"],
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
