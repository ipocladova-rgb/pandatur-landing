"use client";

import { useEffect, useState } from "react";

interface Labels {
  title: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

/**
 * Таймер до конца акции. Время читается только в браузере (после монтирования),
 * поэтому серверная разметка одинакова для всех и не ломает кэш страницы.
 */
export function Countdown({ endsAt, labels }: { endsAt: string; labels: Labels }) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const end = new Date(endsAt).getTime();
    const tick = () => setLeft(end - Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  if (left !== null && left <= 0) return null;
  const p = left === null ? null : parts(left);
  const cells: [keyof Omit<Labels, "title">, number | undefined][] = [
    ["days", p?.days],
    ["hours", p?.hours],
    ["minutes", p?.minutes],
    ["seconds", p?.seconds],
  ];

  return (
    <div role="timer" aria-live="off" className="inline-flex flex-col gap-2">
      <span className="text-sm font-medium text-white/85">{labels.title}</span>
      <div className="flex gap-2">
        {cells.map(([key, value]) => (
          <div key={key} className="min-w-16 rounded-xl bg-white/15 px-3 py-2 text-center backdrop-blur">
            <div className="text-2xl font-bold tabular-nums text-white">
              {value === undefined ? "--" : String(value).padStart(2, "0")}
            </div>
            <div className="text-xs uppercase tracking-wide text-white/80">{labels[key]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
