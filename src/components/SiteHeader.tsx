import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { LanguageSwitcher } from "./LanguageSwitcher";

export async function SiteHeader() {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <header className="sticky top-0 z-30 border-b border-accent/30 bg-brand-dark/95 text-white backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        {/* Логотип — текстовый, пока клиент не прислал SVG */}
        <Link href={`/${locale}`} className="font-display text-2xl font-semibold tracking-wide text-white">
          Sofa <span className="text-accent">Tur</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href={`/${locale}`} className="hidden text-sm font-semibold text-white/85 hover:text-accent sm:inline">
            {dict.nav.catalog}
          </Link>
          <a
            href="#contacts"
            className="hidden rounded-full bg-accent px-4 py-2 text-sm font-semibold text-brand-dark hover:bg-accent-light sm:inline-block"
          >
            {dict.nav.contact}
          </a>
          <LanguageSwitcher current={locale} label={dict.nav.language} />
        </div>
      </div>
    </header>
  );
}
