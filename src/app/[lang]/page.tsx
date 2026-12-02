import type { Metadata } from "next";
import { HeroSlider, type Slide } from "@/components/HeroSlider";
import { Photo } from "@/components/Photo";
import { PromoCard } from "@/components/PromoCard";
import { locales, pick } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getActivePromotions } from "@/lib/content";
import { fill, formatDate, formatPrice } from "@/lib/format";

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

  const slides: Slide[] = promotions.map((p) => ({
    id: p.id,
    href: `/${locale}/${p.slug}`,
    image: p.hero_image_path,
    destination: pick(p.destination, locale) ?? "",
    title: pick(p.title, locale) ?? p.slug,
    subtitle: pick(p.subtitle, locale) ?? "",
    price:
      p.price_from === null
        ? dict.price.onRequest
        : `${dict.price.from} ${formatPrice(p.price_from, p.currency, locale)}`,
    until: p.ends_at ? fill(dict.catalog.until, { date: formatDate(p.ends_at, locale) }) : null,
  }));

  return (
    <main className="flex-1">
      {slides.length > 0 ? (
        <HeroSlider
          slides={slides}
          labels={{
            region: dict.catalog.slider,
            details: dict.catalog.details,
            prev: dict.catalog.prev,
            next: dict.catalog.next,
            goTo: dict.catalog.goTo,
            pause: dict.catalog.pause,
            play: dict.catalog.play,
          }}
        />
      ) : (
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
          <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:py-24" />
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-4 py-14">
        <div className="mb-10 max-w-2xl">
          <span aria-hidden className="mb-4 block h-px w-16 bg-accent" />
          <h1 className="text-3xl font-semibold text-brand-dark sm:text-5xl">{dict.catalog.heading}</h1>
          <p className="mt-4 text-lg text-neutral-600">{dict.catalog.lead}</p>
        </div>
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
