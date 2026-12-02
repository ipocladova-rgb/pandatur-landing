import { describe, expect, it } from "vitest";
import { hasLocale, pick } from "./config";

describe("i18n config", () => {
  it("распознаёт только поддерживаемые языки", () => {
    expect(hasLocale("ro")).toBe(true);
    expect(hasLocale("ru")).toBe(true);
    expect(hasLocale("en")).toBe(true);
    expect(hasLocale("de")).toBe(false);
  });

  it("pick берёт нужный язык, иначе румынский", () => {
    expect(pick({ ro: "Turcia", ru: "Турция" }, "ru")).toBe("Турция");
    expect(pick({ ro: "Turcia" }, "en")).toBe("Turcia");
    expect(pick(null, "ro")).toBeUndefined();
  });
});
