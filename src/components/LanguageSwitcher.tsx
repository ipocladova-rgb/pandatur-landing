"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/i18n/config";
import { LOCALE_COOKIE } from "@/i18n/negotiate";

/** Переключает язык, оставаясь на той же странице (/ro/turcia → /ru/turcia). */
export function LanguageSwitcher({ current, label }: { current: Locale; label: string }) {
  const pathname = usePathname() ?? `/${current}`;
  const rest = pathname.split("/").slice(2).join("/");

  return (
    <nav aria-label={label} className="flex items-center gap-1 text-sm font-semibold">
      {locales.map((l) => (
        <Link
          key={l}
          href={`/${l}${rest ? `/${rest}` : ""}`}
          hrefLang={l}
          // Запоминаем выбор на год: следующий заход без языка в адресе откроется на нём.
          onClick={() => {
            document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
          }}
          aria-current={l === current ? "true" : undefined}
          className={
            l === current
              ? "rounded-md bg-accent px-2 py-1 text-brand-dark"
              : "rounded-md px-2 py-1 text-white/80 hover:bg-white/10"
          }
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
