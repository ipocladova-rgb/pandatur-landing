"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

export interface Slide {
  id: string;
  href: string;
  image: string | null;
  destination: string;
  title: string;
  subtitle: string;
  price: string;
  until: string | null;
}

interface Labels {
  region: string;
  details: string;
  prev: string;
  next: string;
  goTo: string;
  pause: string;
  play: string;
}

const DURATION = 7000;

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/**
 * Слайдер акций на первом экране: плавная смена, медленный «наезд» камеры на фото,
 * появление текста и золотая полоса прогресса. Пауза при наведении и фокусе;
 * при «уменьшить движение» в системе — без автопрокрутки и анимаций.
 */
export function HeroSlider({ slides, labels }: { slides: Slide[]; labels: Labels }) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  // null — пользователь не нажимал паузу: решает системная настройка движения.
  const [userStopped, setStopped] = useState<boolean | null>(null);
  const count = slides.length;

  // В системе включено «уменьшить движение» — без автопрокрутки.
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);

  const go = useCallback((i: number) => setActive(((i % count) + count) % count), [count]);
  const stopped = userStopped ?? reduced;
  const playing = !hovered && !stopped && count > 1;

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => go(active + 1), DURATION);
    return () => clearTimeout(id);
  }, [playing, active, go]);

  if (count === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.region}
      className="relative isolate h-[34rem] overflow-hidden bg-brand-dark text-white sm:h-[40rem]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      {slides.map((s, i) => {
        const on = i === active;
        return (
          <div
            key={s.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${count}`}
            aria-hidden={!on}
            inert={!on}
            className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${on ? "z-10 opacity-100" : "z-0 opacity-0"}`}
          >
            {s.image && (
              <div key={on ? `on-${active}` : "off"} className={`absolute inset-0 ${on ? "anim-kenburns" : ""}`}>
                <Image src={s.image} alt="" fill sizes="100vw" preload={i === 0} className="object-cover" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/95 via-brand-dark/65 to-brand-dark/10" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-brand-dark/80 to-transparent" />

            {on && (
              <div className="relative mx-auto flex h-full w-full max-w-6xl flex-col justify-center gap-5 px-4 pb-16">
                <span className="anim-slide-up flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.25em] text-accent">
                  <span aria-hidden className="h-px w-10 bg-accent" />
                  {s.destination}
                </span>
                <h2 className="anim-slide-up max-w-3xl text-3xl font-semibold leading-tight [overflow-wrap:anywhere] [animation-delay:120ms] sm:text-6xl">
                  {s.title}
                </h2>
                <p className="anim-slide-up max-w-xl text-lg text-white/80 [animation-delay:240ms]">{s.subtitle}</p>
                <p className="anim-slide-up text-lg [animation-delay:340ms]">
                  <span className="font-semibold text-accent">{s.price}</span>
                  {s.until && <span className="ml-3 text-sm text-white/70">· {s.until}</span>}
                </p>
                <div className="anim-slide-up pt-2 [animation-delay:440ms]">
                  <Link
                    href={s.href}
                    className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-7 font-bold text-brand-dark shadow-lg shadow-black/30 transition hover:bg-accent-light"
                  >
                    {labels.details} <span aria-hidden>→</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-20">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pb-6">
            <div className="flex items-center gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={labels.goTo.replace("{n}", String(i + 1))}
                  aria-current={i === active}
                  className="relative h-1 w-12 overflow-hidden rounded-full bg-white/25 sm:w-16"
                >
                  {i === active && (
                    <span
                      key={`${active}-${playing}`}
                      className={`absolute inset-0 bg-accent ${playing ? "anim-progress" : ""}`}
                      style={playing ? { animationDuration: `${DURATION}ms` } : undefined}
                    />
                  )}
                </button>
              ))}
              <span className="ml-3 font-display text-sm tabular-nums text-white/70">
                {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStopped(!stopped)}
                aria-label={stopped ? labels.play : labels.pause}
                className="grid size-10 place-items-center rounded-full ring-1 ring-white/30 transition hover:bg-white/10"
              >
                <span aria-hidden>{stopped ? "▶" : "❚❚"}</span>
              </button>
              <button
                type="button"
                onClick={() => go(active - 1)}
                aria-label={labels.prev}
                className="grid size-10 place-items-center rounded-full ring-1 ring-accent/60 text-accent transition hover:bg-accent hover:text-brand-dark"
              >
                <span aria-hidden>←</span>
              </button>
              <button
                type="button"
                onClick={() => go(active + 1)}
                aria-label={labels.next}
                className="grid size-10 place-items-center rounded-full ring-1 ring-accent/60 text-accent transition hover:bg-accent hover:text-brand-dark"
              >
                <span aria-hidden>→</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
