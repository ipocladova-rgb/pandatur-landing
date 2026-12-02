import type { Translated } from "@/i18n/config";

// Типы повторяют таблицы Supabase (supabase/migrations), чтобы смена источника данных не меняла страницы.

export type Currency = "EUR" | "MDL" | "USD";

export interface Promotion {
  id: string;
  slug: string;
  status: "draft" | "published" | "archived";
  destination: Translated;
  title: Translated;
  subtitle: Translated;
  description: Translated;
  includes: Translated<string[]>;
  conditions: Translated;
  price_from: number | null;
  currency: Currency;
  starts_at: string; // ISO
  ends_at: string | null; // ISO; null — бессрочная
  show_timer: boolean;
  hero_image_path: string | null;
  seo_title: Translated;
  seo_description: Translated;
  sort_order: number;
}

export interface PromotionMedia {
  id: string;
  promotion_id: string;
  storage_path: string | null; // null — заглушка без фото
  alt: Translated;
  sort_order: number;
}

export interface PromotionHotel {
  id: string;
  promotion_id: string;
  name: string;
  stars: number | null;
  location: Translated;
  description: Translated;
  price_from: number | null;
  image_path: string | null;
  sort_order: number;
}

export interface FaqItem {
  id: string;
  promotion_id: string | null;
  question: Translated;
  answer: Translated;
  sort_order: number;
}

export interface Review {
  id: string;
  author_name: string;
  text: string;
  trip_label: Translated | null;
  rating: number | null;
  sort_order: number;
}

export interface SiteSettings {
  phone: string | null;
  viber_number: string | null;
  whatsapp_number: string | null;
  telegram_username: string | null;
  office_address: Translated;
  office_lat: number | null;
  office_lng: number | null;
  working_hours: Translated;
  why_us: Translated<string[]>;
  years_on_market: number | null;
  license_number: string | null;
}

/** Акция вместе со всем, что нужно странице. */
export interface PromotionPageData {
  promotion: Promotion;
  ended: boolean;
  media: PromotionMedia[];
  hotels: PromotionHotel[];
  faq: FaqItem[]; // FAQ акции + общий
}
