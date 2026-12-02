import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "./config";

const dictionaries = {
  ro: () => import("../../messages/ro.json").then((m) => m.default),
  ru: () => import("../../messages/ru.json").then((m) => m.default),
  en: () => import("../../messages/en.json").then((m) => m.default),
};

export type Dictionary = Awaited<ReturnType<(typeof dictionaries)["ro"]>>;

/** Текущий язык из URL (/{lang}/...). Только для серверных компонентов. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!hasLocale(value)) notFound();
  return value;
}

export async function getDictionary(): Promise<Dictionary> {
  return dictionaries[await getLocale()]();
}
