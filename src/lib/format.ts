import type { Locale } from "@/i18n/config";
import type { Currency } from "@/lib/content/types";

export const TIME_ZONE = "Europe/Chisinau";

const intlLocale: Record<Locale, string> = { ro: "ro-MD", ru: "ru-RU", en: "en-GB" };

export function formatPrice(amount: number, currency: Currency, locale: Locale): string {
  return new Intl.NumberFormat(intlLocale[locale], {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** Подставляет {name} в строку словаря. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}
