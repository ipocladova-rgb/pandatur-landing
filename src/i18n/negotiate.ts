import { defaultLocale, hasLocale, type Locale } from "./config";

/** Cookie с языком, который посетитель выбрал сам (кнопками RO/RU/EN). */
export const LOCALE_COOKIE = "lang";

// Близкие языки, для которых лучше подходит одна из наших версий.
const aliases: Record<string, Locale> = {
  mo: "ro", // молдавский
  uk: "ru",
  be: "ru",
  kk: "ru",
};

/**
 * Язык для посетителя без языка в адресе:
 * 1) сохранённый выбор; 2) первый подходящий язык браузера (Accept-Language по весу q); 3) румынский.
 */
export function negotiateLocale(acceptLanguage: string | null, saved: string | undefined): Locale {
  if (saved && hasLocale(saved)) return saved;
  if (!acceptLanguage) return defaultLocale;

  const ranked = acceptLanguage
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { base: tag.toLowerCase().split("-")[0], q: q ? Number(q.slice(2)) || 0 : 1, index };
    })
    .filter((x) => x.base && x.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);

  for (const { base } of ranked) {
    if (hasLocale(base)) return base;
    if (aliases[base]) return aliases[base];
  }
  return defaultLocale;
}
