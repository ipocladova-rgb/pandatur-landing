// Заглушка вместо фото, пока клиент не загрузил снимки (storage_path = null).
// Цвет стабильно зависит от строки-ключа, чтобы карточки отличались.

const gradients = [
  "from-[#0b6e79] to-[#3fb5c0]",
  "from-[#f2762e] to-[#f7b267]",
  "from-[#1d4e89] to-[#5fa8d3]",
  "from-[#2a7f62] to-[#8fd6a5]",
  "from-[#8e3b7e] to-[#e08cc4]",
];

function hash(s: string) {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

export function PhotoPlaceholder({ seed, label, className = "" }: { seed: string; label?: string; className?: string }) {
  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      className={`flex items-end bg-gradient-to-br p-4 ${gradients[hash(seed) % gradients.length]} ${className}`}
    >
      {label && <span className="text-sm font-semibold text-white/90">{label}</span>}
    </div>
  );
}
