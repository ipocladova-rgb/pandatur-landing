import { cacheLife, cacheTag } from "next/cache";
import { demoFaq, demoHotels, demoMedia, demoPromotions, demoReviews, demoSettings } from "./demo";
import { isActive, isEnded } from "./status";
import type { Promotion, PromotionPageData, Review, SiteSettings } from "./types";

// Единая точка чтения контента для публичных страниц.
// Сейчас источник — демо-данные; на этапе подключения Supabase меняется только этот файл.
// Кэш: 5 минут (статус «завершилась» может отставать не больше чем на это время),
// после правок в админке сбрасывается по тегу "content".

export const CONTENT_TAG = "content";

export async function getActivePromotions(): Promise<Promotion[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);
  const now = new Date();
  return demoPromotions(now)
    .filter((p) => isActive(p, now))
    .sort((a, b) => a.sort_order - b.sort_order);
}

/** Опубликованная акция по slug (в т. ч. завершённая) или null. */
export async function getPromotionPage(slug: string): Promise<PromotionPageData | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);
  const now = new Date();
  const promotion = demoPromotions(now).find(
    (p) => p.slug === slug && p.status === "published" && new Date(p.starts_at) <= now,
  );
  if (!promotion) return null;
  const byOrder = <T extends { sort_order: number }>(a: T, b: T) => a.sort_order - b.sort_order;
  return {
    promotion,
    ended: isEnded(promotion, now),
    media: demoMedia.filter((m) => m.promotion_id === promotion.id).sort(byOrder),
    hotels: demoHotels.filter((h) => h.promotion_id === promotion.id).sort(byOrder),
    faq: [
      ...demoFaq.filter((f) => f.promotion_id === promotion.id).sort(byOrder),
      ...demoFaq.filter((f) => f.promotion_id === null).sort(byOrder),
    ],
  };
}

/** Slug всех опубликованных акций — для sitemap и предварительной сборки страниц. */
export async function getPublishedSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);
  const now = new Date();
  return demoPromotions(now)
    .filter((p) => p.status === "published" && new Date(p.starts_at) <= now)
    .map((p) => p.slug);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);
  return demoSettings;
}

export async function getReviews(): Promise<Review[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);
  return [...demoReviews].sort((a, b) => a.sort_order - b.sort_order);
}
