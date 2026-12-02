import type { Dictionary } from "@/i18n/dictionaries";
import type { MessengerKind, MessengerLink } from "@/lib/messengers";

const styles: Record<MessengerKind, string> = {
  viber: "bg-[#7360f2] hover:bg-[#5e4bd9] text-white",
  whatsapp: "bg-[#1fa855] hover:bg-[#178a45] text-white",
  telegram: "bg-[#2a9fd8] hover:bg-[#1f86b8] text-white",
  call: "bg-white text-brand-dark ring-1 ring-brand/30 hover:bg-brand-soft",
};

/**
 * Кнопки «написать / позвонить». data-track — для событий аналитики (этап 5).
 */
export function MessengerButtons({
  links,
  dict,
  className = "",
}: {
  links: MessengerLink[];
  dict: Dictionary;
  className?: string;
}) {
  if (links.length === 0) return null;
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {links.map((link) => (
        <a
          key={link.kind}
          href={link.href}
          data-track={link.kind === "call" ? "click_call" : "click_messenger"}
          data-channel={link.kind}
          {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className={`inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors ${styles[link.kind]}`}
        >
          {dict.messengers[link.kind]}
        </a>
      ))}
    </div>
  );
}
