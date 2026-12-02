import Link from "next/link";
import { pick, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Promotion } from "@/lib/content/types";
import { fill, formatDate, formatPrice } from "@/lib/format";
import { Photo } from "./Photo";

export function PriceText({ promotion, locale, dict }: { promotion: Promotion; locale: Locale; dict: Dictionary }) {
  if (promotion.price_from === null) return <>{dict.price.onRequest}</>;
  return (
    <>
      {dict.price.from} <strong>{formatPrice(promotion.price_from, promotion.currency, locale)}</strong>
    </>
  );
}

export function PromoCard({ promotion, locale, dict }: { promotion: Promotion; locale: Locale; dict: Dictionary }) {
  const title = pick(promotion.title, locale) ?? promotion.slug;
  return (
    <Link
      href={`/${locale}/${promotion.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <Photo
        src={promotion.hero_image_path}
        alt={title}
        seed={promotion.slug}
        label={pick(promotion.destination, locale)}
        sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
        className="aspect-[16/10]"
      />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="text-xl font-semibold leading-snug text-brand-dark group-hover:text-accent-dark">{title}</h3>
        <p className="text-sm text-neutral-600">{pick(promotion.subtitle, locale)}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <span className="text-sm text-neutral-800">
            <PriceText promotion={promotion} locale={locale} dict={dict} />
          </span>
          {promotion.ends_at && (
            <span className="text-xs text-neutral-500">
              {fill(dict.catalog.until, { date: formatDate(promotion.ends_at, locale) })}
            </span>
          )}
        </div>
        <span className="mt-2 text-sm font-semibold text-accent-dark">{dict.catalog.details} →</span>
      </div>
    </Link>
  );
}
