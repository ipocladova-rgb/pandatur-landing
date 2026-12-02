import { describe, expect, it } from "vitest";
import { isActive, isEnded } from "./status";

const now = new Date("2027-03-01T12:00:00Z");
const base = { status: "published" as const, starts_at: "2027-01-01T00:00:00Z", ends_at: "2027-04-01T00:00:00Z" };

describe("статус акции", () => {
  it("активна в своём сроке", () => {
    expect(isActive(base, now)).toBe(true);
    expect(isEnded(base, now)).toBe(false);
  });

  it("бессрочная акция не заканчивается", () => {
    expect(isActive({ ...base, ends_at: null }, now)).toBe(true);
    expect(isEnded({ ends_at: null }, now)).toBe(false);
  });

  it("завершённая не активна", () => {
    const ended = { ...base, ends_at: "2027-02-01T00:00:00Z" };
    expect(isEnded(ended, now)).toBe(true);
    expect(isActive(ended, now)).toBe(false);
  });

  it("ровно в момент окончания уже завершена", () => {
    expect(isEnded({ ends_at: now.toISOString() }, now)).toBe(true);
  });

  it("ещё не начавшаяся и черновик не активны", () => {
    expect(isActive({ ...base, starts_at: "2027-03-02T00:00:00Z" }, now)).toBe(false);
    expect(isActive({ ...base, status: "draft" }, now)).toBe(false);
  });
});
