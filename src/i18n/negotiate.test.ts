import { describe, expect, it } from "vitest";
import { negotiateLocale } from "./negotiate";

describe("язык посетителя", () => {
  it("сохранённый выбор важнее браузера", () => {
    expect(negotiateLocale("ru-RU,ru;q=0.9", "en")).toBe("en");
  });

  it("неизвестное значение cookie игнорируется", () => {
    expect(negotiateLocale("ru", "de")).toBe("ru");
  });

  it("берёт язык браузера", () => {
    expect(negotiateLocale("ru-RU,ru;q=0.9,en;q=0.8", undefined)).toBe("ru");
    expect(negotiateLocale("ro-MD,ro;q=0.9", undefined)).toBe("ro");
    expect(negotiateLocale("en-US,en;q=0.9", undefined)).toBe("en");
  });

  it("учитывает вес q, а не порядок", () => {
    expect(negotiateLocale("en;q=0.5,ru;q=0.9", undefined)).toBe("ru");
  });

  it("пропускает неподдерживаемые и берёт следующий", () => {
    expect(negotiateLocale("de-DE,de;q=0.9,en;q=0.8", undefined)).toBe("en");
  });

  it("близкие языки: украинский → русский", () => {
    expect(negotiateLocale("uk-UA,uk;q=0.9", undefined)).toBe("ru");
  });

  it("без подсказок — румынский", () => {
    expect(negotiateLocale(null, undefined)).toBe("ro");
    expect(negotiateLocale("de,fr;q=0.8", undefined)).toBe("ro");
  });
});
