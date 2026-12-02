import { NextResponse, type NextRequest } from "next/server";
import { locales } from "@/i18n/config";
import { LOCALE_COOKIE, negotiateLocale } from "@/i18n/negotiate";

// Публичные адреса всегда с языком: /ro, /ru, /en.
// Адрес без языка (например, просто домен) → язык, выбранный ранее, иначе язык браузера, иначе румынский.
// Адрес с языком (ссылки из рекламы) не трогаем: язык объявления важнее.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;

  const locale = negotiateLocale(request.headers.get("accept-language"), request.cookies.get(LOCALE_COOKIE)?.value);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  const response = NextResponse.redirect(url);
  // Ответ зависит от языка браузера и cookie — кэши не должны отдавать его всем одинаково.
  response.headers.set("Vary", "Accept-Language, Cookie");
  return response;
}

export const config = {
  // Не трогаем API, админку, служебные файлы Next и файлы с расширением (robots.txt, картинки).
  matcher: ["/((?!api|admin|_next|.*\\..*).*)"],
};
