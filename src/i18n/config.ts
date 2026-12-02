export const locales = ["ro", "ru", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ro";

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** Переводимое поле из базы: {"ro": "...", "ru": "...", "en": "..."} */
export type Translated<T = string> = Partial<Record<Locale, T>>;

/** Значение на нужном языке с запасным вариантом на языке по умолчанию. */
export function pick<T>(field: Translated<T> | null | undefined, locale: Locale): T | undefined {
  if (!field) return undefined;
  return field[locale] ?? field[defaultLocale];
}
