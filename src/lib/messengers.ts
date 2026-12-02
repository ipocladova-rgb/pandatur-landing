import type { SiteSettings } from "@/lib/content/types";

export type MessengerKind = "viber" | "whatsapp" | "telegram" | "call";

export interface MessengerLink {
  kind: MessengerKind;
  href: string;
}

const digits = (phone: string) => phone.replace(/[^\d]/g, "");

/**
 * Ссылки «написать / позвонить». Текст с названием акции подставляется там, где мессенджер это умеет
 * (WhatsApp). Viber и Telegram по ссылке открывают чат без готового текста.
 */
export function messengerLinks(settings: SiteSettings, prefill?: string): MessengerLink[] {
  const links: MessengerLink[] = [];
  if (settings.viber_number) {
    links.push({ kind: "viber", href: `viber://chat?number=%2B${digits(settings.viber_number)}` });
  }
  if (settings.whatsapp_number) {
    const text = prefill ? `?text=${encodeURIComponent(prefill)}` : "";
    links.push({ kind: "whatsapp", href: `https://wa.me/${digits(settings.whatsapp_number)}${text}` });
  }
  if (settings.telegram_username) {
    links.push({ kind: "telegram", href: `https://t.me/${settings.telegram_username.replace(/^@/, "")}` });
  }
  if (settings.phone) {
    links.push({ kind: "call", href: `tel:+${digits(settings.phone)}` });
  }
  return links;
}
