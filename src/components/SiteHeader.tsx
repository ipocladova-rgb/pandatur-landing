import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { LanguageSwitcher } from "./LanguageSwitcher";

export async function SiteHeader() {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        {/* Логотип — текстовый, пока клиент не прислал SVG */}
        <Link href={`/${locale}`} className="text-xl font-extrabold tracking-tight text-brand-dark">
          Panda<span className="text-accent">tur</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href={`/${locale}`} className="hidden text-sm font-semibold text-brand-dark hover:underline sm:inline">
            {dict.nav.catalog}
          </Link>
          <a
            href="#contacts"
            className="hidden rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-dark sm:inline-block"
          >
            {dict.nav.contact}
          </a>
          <LanguageSwitcher current={locale} label={dict.nav.language} />
        </div>
      </div>
    </header>
  );
}
