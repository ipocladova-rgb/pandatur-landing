import type { Promotion } from "./types";

/** Акция показывается в каталоге: опубликована, уже началась и ещё не закончилась. */
export function isActive(p: Pick<Promotion, "status" | "starts_at" | "ends_at">, now: Date): boolean {
  if (p.status !== "published") return false;
  if (new Date(p.starts_at) > now) return false;
  return !isEnded(p, now);
}

/** Срок акции истёк (страница остаётся доступной с плашкой «акция завершилась»). */
export function isEnded(p: Pick<Promotion, "ends_at">, now: Date): boolean {
  return p.ends_at !== null && new Date(p.ends_at) <= now;
}
