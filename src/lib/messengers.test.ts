import { describe, expect, it } from "vitest";
import { messengerLinks } from "./messengers";
import { fill } from "./format";
import type { SiteSettings } from "./content/types";

const settings = {
  phone: "+373 69 123 456",
  viber_number: "+37369123456",
  whatsapp_number: "+373 (69) 123-456",
  telegram_username: "@pandatur",
} as SiteSettings;

describe("ссылки мессенджеров", () => {
  it("строит ссылки по всем заполненным контактам", () => {
    const links = Object.fromEntries(messengerLinks(settings, "Turcia 2027").map((l) => [l.kind, l.href]));
    expect(links.viber).toBe("viber://chat?number=%2B37369123456");
    expect(links.whatsapp).toBe("https://wa.me/37369123456?text=Turcia%202027");
    expect(links.telegram).toBe("https://t.me/pandatur");
    expect(links.call).toBe("tel:+37369123456");
  });

  it("пропускает незаполненные каналы", () => {
    const links = messengerLinks({ ...settings, viber_number: null, telegram_username: null });
    expect(links.map((l) => l.kind)).toEqual(["whatsapp", "call"]);
  });
});

describe("fill", () => {
  it("подставляет значения", () => {
    expect(fill("до {date}", { date: "1 мая" })).toBe("до 1 мая");
    expect(fill("{n} лет", { n: 10 })).toBe("10 лет");
  });
});
