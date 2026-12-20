import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CoreStatKey, Locale, RarityTier } from "@/types/optimizer";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCash(amount: number, currency = "cash"): string {
  if (amount <= 0) return "Free";
  if (currency === "candy") return `${amount.toLocaleString("en-US")} Candy`;
  if (currency === "ornament")
    return `${amount.toLocaleString("en-US")} Ornaments`;
  if (currency === "heart_crystal")
    return `${amount.toLocaleString("en-US")} Hearts`;

  if (amount >= 1_000_000_000_000) {
    return `$${(amount / 1_000_000_000_000).toFixed(amount % 1_000_000_000_000 === 0 ? 0 : 1)}T`;
  }
  if (amount >= 1_000_000_000) {
    return `$${(amount / 1_000_000_000).toFixed(amount % 1_000_000_000 === 0 ? 0 : 1)}B`;
  }
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  if (amount >= 10_000) {
    return `$${(amount / 1_000).toFixed(amount % 1_000 === 0 ? 0 : 1)}K`;
  }
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatStatNumber(stat: CoreStatKey, value: number): string {
  const isPct =
    stat === "dig_speed" ||
    stat === "shake_speed" ||
    stat === "size_boost" ||
    stat === "sell_boost" ||
    stat === "modifier_boost";

  const rounded =
    Math.abs(value) >= 100
      ? Math.round(value).toLocaleString("en-US")
      : Number(value.toFixed(1)).toLocaleString("en-US");
  return isPct ? `${rounded}%` : rounded;
}

/**
 * Restrained, high-contrast stat color system:
 * Small indicator dots carry stat identity while keeping text crisp and readable.
 */
export const STAT_META: Record<
  CoreStatKey,
  {
    label: { en: string; id: string };
    mobileLabel: string;
    short: string;
    dotColor: string;
    accentText: string;
    isPercent: boolean;
  }
> = {
  luck: {
    label: { en: "Luck", id: "Luck" },
    mobileLabel: "Luck",
    short: "LUCK",
    dotColor: "bg-emerald-400",
    accentText: "text-emerald-400",
    isPercent: false,
  },
  capacity: {
    label: { en: "Capacity", id: "Capacity" },
    mobileLabel: "Capacity",
    short: "CAP",
    dotColor: "bg-amber-400",
    accentText: "text-amber-300",
    isPercent: false,
  },
  dig_strength: {
    label: { en: "Dig Strength", id: "Dig Strength" },
    mobileLabel: "Dig Str",
    short: "DIG STR",
    dotColor: "bg-orange-400",
    accentText: "text-orange-300",
    isPercent: false,
  },
  dig_speed: {
    label: { en: "Dig Speed", id: "Dig Speed" },
    mobileLabel: "Dig Speed",
    short: "DIG SPD",
    dotColor: "bg-sky-400",
    accentText: "text-sky-300",
    isPercent: true,
  },
  shake_strength: {
    label: { en: "Shake Strength", id: "Shake Strength" },
    mobileLabel: "Shake Str",
    short: "SHK STR",
    dotColor: "bg-rose-400",
    accentText: "text-rose-300",
    isPercent: false,
  },
  shake_speed: {
    label: { en: "Shake Speed", id: "Shake Speed" },
    mobileLabel: "Shake Spd",
    short: "SHK SPD",
    dotColor: "bg-slate-300",
    accentText: "text-slate-200",
    isPercent: true,
  },
  size_boost: {
    label: { en: "Size Boost", id: "Size Boost" },
    mobileLabel: "Size Boost",
    short: "SIZE",
    dotColor: "bg-red-400",
    accentText: "text-red-300",
    isPercent: true,
  },
  sell_boost: {
    label: { en: "Sell Boost", id: "Sell Boost" },
    mobileLabel: "Sell Boost",
    short: "SELL",
    dotColor: "bg-yellow-400",
    accentText: "text-yellow-300",
    isPercent: true,
  },
  modifier_boost: {
    label: { en: "Modifier Boost", id: "Modifier Boost" },
    mobileLabel: "Mod Boost",
    short: "MOD",
    dotColor: "bg-teal-400",
    accentText: "text-teal-300",
    isPercent: true,
  },
};

/**
 * Muted, crisp rarity pills — dark neutral background with clear colored dot and legible label.
 */
export const RARITY_STYLES: Record<
  RarityTier,
  { badge: string; dot: string; label: { en: string; id: string } }
> = {
  common: {
    badge: "bg-[#1b1f2b] text-slate-300 border-[#2e3447]",
    dot: "bg-slate-400",
    label: { en: "Common", id: "Common" },
  },
  uncommon: {
    badge: "bg-[#15231e] text-emerald-300 border-emerald-500/25",
    dot: "bg-emerald-400",
    label: { en: "Uncommon", id: "Uncommon" },
  },
  rare: {
    badge: "bg-[#142030] text-sky-300 border-sky-500/25",
    dot: "bg-sky-400",
    label: { en: "Rare", id: "Rare" },
  },
  epic: {
    badge: "bg-[#211830] text-violet-300 border-violet-500/25",
    dot: "bg-violet-400",
    label: { en: "Epic", id: "Epic" },
  },
  legendary: {
    badge: "bg-[#272013] text-amber-300 border-amber-500/30",
    dot: "bg-amber-400",
    label: { en: "Legendary", id: "Legendary" },
  },
  mythic: {
    badge: "bg-[#291727] text-fuchsia-300 border-fuchsia-500/30",
    dot: "bg-fuchsia-400",
    label: { en: "Mythic", id: "Mythic" },
  },
  exotic: {
    badge: "bg-[#2b151a] text-rose-300 border-rose-500/35",
    dot: "bg-rose-400",
    label: { en: "Exotic", id: "Exotic" },
  },
};

export function statLabel(stat: CoreStatKey, locale: Locale): string {
  return STAT_META[stat].label[locale];
}
