import type { Locale, RarityTier } from "@/types/optimizer";
import { cn, RARITY_STYLES } from "@/lib/utils";

export function RarityBadge({
  rarity,
  locale = "en",
  className,
}: {
  rarity: RarityTier;
  locale?: Locale;
  className?: string;
}) {
  const style = RARITY_STYLES[rarity];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium",
        style.badge,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
      {style.label[locale]}
    </span>
  );
}
