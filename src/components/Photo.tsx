import Image from "next/image";
import { PhotoPlaceholder } from "./PhotoPlaceholder";

/**
 * Фото с оптимизацией next/image; если фото нет — цветная заглушка.
 * Контейнер задаёт размер (aspect-ratio или absolute inset-0), картинка заполняет его.
 */
export function Photo({
  src,
  alt,
  seed,
  sizes,
  className = "",
  preload = false,
  label,
}: {
  src: string | null;
  alt: string;
  seed: string;
  sizes: string;
  className?: string;
  preload?: boolean;
  label?: string;
}) {
  if (!src) return <PhotoPlaceholder seed={seed} label={label ?? alt} className={className} />;
  return (
    // Позиционирование: по умолчанию relative; фон первого экрана передаёт "absolute inset-0".
    <div className={`${className.includes("absolute") ? "" : "relative"} overflow-hidden bg-brand-soft ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} preload={preload} className="object-cover" />
      {label && (
        <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-3 py-1 text-sm font-semibold text-white backdrop-blur">
          {label}
        </span>
      )}
    </div>
  );
}
