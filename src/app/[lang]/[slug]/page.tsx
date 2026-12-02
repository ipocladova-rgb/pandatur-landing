import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Countdown } from "@/components/Countdown";
import { MessengerButtons } from "@/components/MessengerButtons";
import { Photo } from "@/components/Photo";
import { PriceText, PromoCard } from "@/components/PromoCard";
import { locales, pick } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getActivePromotions, getPromotionPage, getPublishedSlugs, getReviews, getSiteSettings } from "@/lib/content";
import { fill, formatDate } from "@/lib/format";
import { messengerLinks } from "@/lib/messengers";

export async function generateStaticParams() {
  return (await getPublishedSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [locale, data] = await Promise.all([getLocale(), getPromotionPage(slug)]);
  if (!data) return {};
  const p = data.promotion;
  return {
    title: pick(p.seo_title, locale) ?? pick(p.title, locale),
    description: pick(p.seo_description, locale) ?? pick(p.subtitle, locale),
    alternates: {
      canonical: `/${locale}/${slug}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/${slug}`])),
    },
    // Завершённую акцию не продвигаем в поиске, но ссылки из старой рекламы работают.
    robots: data.ended ? { index: false, follow: true } : undefined,
  };
}

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-10">
      <h2 className="mb-6 text-3xl font-semibold text-brand-dark sm:text-4xl">{title}</h2>
      {children}
    </section>
  );
}

// Содержимое зависит от адреса (slug), поэтому оно внутри <Suspense>: шапка и подвал
// отдаются сразу из общего кэша, а блоки акции подгружаются следом.
export default function PromotionPage({ params }: PageProps<"/[lang]/[slug]">) {
  return (
    <Suspense fallback={<PromotionSkeleton />}>
      <PromotionContent params={params} />
    </Suspense>
  );
}

function PromotionSkeleton() {
  return (
    <main className="flex-1" aria-busy="true">
      <div className="h-[28rem] animate-pulse bg-brand/30" />
      <div className="mx-auto grid w-full max-w-6xl gap-3 px-4 py-10">
        <div className="h-8 w-48 animate-pulse rounded bg-black/10" />
        <div className="h-24 animate-pulse rounded-xl bg-black/5" />
      </div>
    </main>
  );
}

async function PromotionContent({ params }: { params: PageProps<"/[lang]/[slug]">["params"] }) {
  const { slug } = await params;
  const [dict, locale, data, settings, reviews] = await Promise.all([
    getDictionary(),
    getLocale(),
    getPromotionPage(slug),
    getSiteSettings(),
    getReviews(),
  ]);
  if (!data) notFound();

  const { promotion: p, ended, media, hotels, faq } = data;
  const title = pick(p.title, locale) ?? p.slug;
  const includes = pick(p.includes, locale) ?? [];
  const whyUs = pick(settings.why_us, locale) ?? [];
  const links = messengerLinks(settings, fill(dict.promo.prefill, { title }));
  const otherDeals = ended ? (await getActivePromotions()).filter((x) => x.id !== p.id).slice(0, 3) : [];

  return (
    <main className="flex-1">
      {ended && (
        <div role="status" className="bg-accent text-brand-dark">
          <div className="mx-auto w-full max-w-6xl px-4 py-4">
            <p className="text-lg font-bold">{dict.promo.endedTitle}</p>
            <p className="text-brand-dark/80">{dict.promo.endedText}</p>
          </div>
        </div>
      )}

      {/* Первый экран */}
      <section className="relative overflow-hidden text-white">
        <Photo src={p.hero_image_path} alt={title} seed={p.slug} sizes="100vw" preload className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/95 via-brand-dark/65 to-brand-dark/10" />
        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-14 sm:py-24">
          <span className="w-fit text-sm font-semibold uppercase tracking-[0.25em] text-accent">
            {pick(p.destination, locale)}
          </span>
          <h1 className="max-w-3xl text-3xl font-semibold leading-tight [overflow-wrap:anywhere] sm:text-6xl">{title}</h1>
          <p className="max-w-2xl text-lg text-white/90">{pick(p.subtitle, locale)}</p>
          <p className="text-xl">
            <PriceText promotion={p} locale={locale} dict={dict} />
          </p>
          {!ended && (
            <p className="text-sm text-white/85">
              {p.ends_at ? fill(dict.promo.until, { date: formatDate(p.ends_at, locale) }) : dict.promo.noEnd}
            </p>
          )}
          {!ended && p.show_timer && p.ends_at && (
            <Countdown
              endsAt={p.ends_at}
              labels={{
                title: dict.promo.timerTitle,
                days: dict.promo.days,
                hours: dict.promo.hours,
                minutes: dict.promo.minutes,
                seconds: dict.promo.seconds,
              }}
            />
          )}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#lead"
              className="inline-flex min-h-12 items-center rounded-full bg-accent px-7 text-base font-bold text-brand-dark shadow-lg hover:bg-accent-light"
            >
              {dict.promo.cta}
            </a>
            <MessengerButtons links={links} dict={dict} />
          </div>
        </div>
      </section>

      {ended && otherDeals.length > 0 && (
        <Section title={dict.promo.otherDeals}>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {otherDeals.map((d) => (
              <PromoCard key={d.id} promotion={d} locale={locale} dict={dict} />
            ))}
          </div>
        </Section>
      )}

      {includes.length > 0 && (
        <Section title={dict.promo.includes}>
          <div className="grid gap-8 md:grid-cols-2">
            <ul className="grid gap-3">
              {includes.map((item) => (
                <li key={item} className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
                  <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-sm text-accent">
                    ✓
                  </span>
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-lg leading-relaxed text-neutral-700">{pick(p.description, locale)}</p>
          </div>
        </Section>
      )}

      {media.length > 0 && (
        <Section title={dict.promo.gallery}>
          {/* Чётное число фото — ровная сетка 2×2 / 4 в ряд; иначе первое фото крупное на телефоне. */}
          <div className={`grid grid-cols-2 gap-3 ${media.length === 2 ? "" : media.length % 2 === 0 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
            {media.map((m, i) => {
              const wide = i === 0 && media.length % 2 === 1;
              return (
                <Photo
                  key={m.id}
                  src={m.storage_path}
                  alt={pick(m.alt, locale) ?? ""}
                  seed={`${p.slug}-${i}`}
                  sizes={wide ? "(min-width: 768px) 33vw, 100vw" : "(min-width: 768px) 33vw, 50vw"}
                  className={`rounded-2xl ${wide ? "col-span-2 aspect-[16/9] md:col-span-1 md:aspect-square" : media.length % 2 === 0 ? "aspect-[3/4]" : "aspect-square"}`}
                />
              );
            })}
          </div>
        </Section>
      )}

      {hotels.length > 0 && (
        <Section title={dict.promo.hotels}>
          <div className="grid gap-6 md:grid-cols-2">
            {hotels.map((h) => (
              <article key={h.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                <Photo src={h.image_path} alt={h.name} seed={h.id} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[16/9]" />
                <div className="p-5">
                  <h3 className="text-lg font-bold">
                    {h.name}
                    {h.stars && (
                      <span className="ml-2 text-accent-dark" aria-label={`${h.stars}★`}>
                        {"★".repeat(h.stars)}
                      </span>
                    )}
                  </h3>
                  <p className="text-sm text-neutral-500">{pick(h.location, locale)}</p>
                  <p className="mt-3 text-neutral-700">{pick(h.description, locale)}</p>
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      {pick(p.conditions, locale) && (
        <Section title={dict.promo.conditions}>
          <p className="max-w-3xl leading-relaxed text-neutral-700">{pick(p.conditions, locale)}</p>
        </Section>
      )}

      {whyUs.length > 0 && (
        <div className="bg-brand-soft">
          <Section title={dict.promo.whyUs}>
            <div className="grid gap-4 sm:grid-cols-3">
              {whyUs.map((item) => (
                <div key={item} className="rounded-2xl bg-white p-5 font-medium shadow-sm">
                  {item}
                </div>
              ))}
            </div>
            {(settings.years_on_market || settings.license_number) && (
              <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-brand-dark">
                {settings.years_on_market && <span>{fill(dict.promo.years, { n: settings.years_on_market })}</span>}
                {settings.license_number && <span>{fill(dict.promo.license, { number: settings.license_number })}</span>}
              </p>
            )}
          </Section>
        </div>
      )}

      {reviews.length > 0 && (
        <Section title={dict.promo.reviews}>
          <div className="grid gap-4 md:grid-cols-3">
            {reviews.map((r) => (
              <figure key={r.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                {r.rating && <div className="text-accent-dark" aria-label={`${r.rating}/5`}>{"★".repeat(r.rating)}</div>}
                <blockquote className="mt-2 text-neutral-700">{r.text}</blockquote>
                <figcaption className="mt-4 text-sm font-semibold">
                  {r.author_name}
                  {r.trip_label && <span className="font-normal text-neutral-500"> · {pick(r.trip_label, locale)}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {faq.length > 0 && (
        <Section title={dict.promo.faq}>
          <div className="max-w-3xl divide-y divide-black/10 rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
            {faq.map((f) => (
              <details key={f.id} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {pick(f.question, locale)}
                  <span aria-hidden className="text-accent-dark transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-neutral-700">{pick(f.answer, locale)}</p>
              </details>
            ))}
          </div>
        </Section>
      )}

      {/* Заявка. Форма с сохранением в базу — этап 3; пока мессенджеры и звонок. */}
      <div className="bg-white">
        <Section title={dict.lead.heading} id="lead">
          <p className="max-w-2xl text-lg text-neutral-700">{dict.lead.text}</p>
          <MessengerButtons links={links} dict={dict} className="mt-6" />
        </Section>
      </div>
    </main>
  );
}
