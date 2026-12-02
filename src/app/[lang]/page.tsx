import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { PromoCard } from "@/components/PromoCard";
import { locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getActivePromotions } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])),
    },
  };
}

// Каталог активных акций — корень языка: /ro, /ru, /en.
export default async function CatalogPage() {
  const [dict, locale, promotions] = await Promise.all([getDictionary(), getLocale(), getActivePromotions()]);

  return (
    <main className="flex-1">
      <section className="relative overflow-hidden bg-brand-dark text-white">
        {/* Демо-фото со стока Unsplash; клиент заменит своим */}
        <Photo
          src="https://images.unsplash.com/photo-1576696058573-12b47c49559e?w=2400&q=80"
          alt=""
          seed="catalog"
          sizes="100vw"
          preload
          className="absolute inset-0"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/90 via-brand-dark/60 to-brand-dark/20" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:py-24">
          <h1 className="max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">{dict.catalog.heading}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/85">{dict.catalog.lead}</p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        {promotions.length === 0 ? (
          <p className="text-neutral-600">{dict.catalog.empty}</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {promotions.map((p) => (
              <PromoCard key={p.id} promotion={p} locale={locale} dict={dict} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
