import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { getActivePromotions } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

// В sitemap только каталог и активные акции (завершённые помечены noindex).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const promotions = await getActivePromotions();
  const entry = (path: string) => ({
    url: `${SITE_URL}/ro${path}`,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${SITE_URL}/${l}${path}`])) },
  });
  return [entry(""), ...promotions.map((p) => entry(`/${p.slug}`))];
}
