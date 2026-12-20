"use client";

import { memo, useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  GitCompareArrows,
  Share2,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type {
  CoreStatKey,
  DerivedGameplayMetrics,
  Locale,
  StatBreakdownLine,
} from "@/types/optimizer";
import { ALL_CORE_STATS } from "@/lib/stat-engine";
import { cn, formatCash, formatStatNumber, STAT_META } from "@/lib/utils";

export const StatBreakdownPanel = memo(function StatBreakdownPanel({
  stats,
  derived,
  highlightedStats,
  buildLabel,
  copiedFlag,
  onSetCompareA,
  onSetCompareB,
  onOpenPresets,
  onCopyShareLink,
  onCopyDiscord,
}: {
  stats: Record<CoreStatKey, StatBreakdownLine>;
  derived: DerivedGameplayMetrics;
  highlightedStats: CoreStatKey[];
  buildLabel: string;
  copiedFlag: "link" | "discord" | null;
  onSetCompareA: () => void;
  onSetCompareB: () => void;
  onOpenPresets: () => void;
  onCopyShareLink: () => void;
  onCopyDiscord: () => void;
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations("optimizer");
  const [expandedStat, setExpandedStat] = useState<CoreStatKey | null>(null);

  return (
    <div className="space-y-4">
      {/* MAIN SETTINGS -> STATS CARD */}
      <div className="surface-card rounded-xl">
        {/* Card Header + Quick Actions */}
        <div className="border-b border-[#242938] px-3.5 py-3.5 sm:px-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold text-[#f4f6fa] sm:text-base">
                {t("statPanelTitle")}
              </h2>
              <p className="mt-0.5 truncate text-xs text-[#8b93a8]">
                {buildLabel} · {formatCash(derived.estimatedCashCost)}
              </p>
            </div>
            <button
              type="button"
              onClick={onCopyDiscord}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-[#e5a93b] px-3 py-1.5 text-xs font-bold text-[#0b0d12] transition hover:bg-[#f0ba52] sm:min-h-0"
            >
              {copiedFlag === "discord" ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedFlag === "discord" ? t("copied") : "Discord"}
            </button>
          </div>

          {/* Subtle flat action toolbar (2x2 clean grid on mobile, flex on sm+) */}
          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
            <button
              type="button"
              onClick={onSetCompareA}
              className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-md border border-[#242938] bg-[#181c27] px-2.5 py-1 text-xs font-medium text-[#d1d5e2] transition hover:border-[#343b52] hover:text-white sm:min-h-0 sm:justify-start"
            >
              <GitCompareArrows className="h-3 w-3 shrink-0 text-[#9ca3b8]" />
              <span className="truncate">{t("setCompareA")}</span>
            </button>
            <button
              type="button"
              onClick={onSetCompareB}
              className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-md border border-[#242938] bg-[#181c27] px-2.5 py-1 text-xs font-medium text-[#d1d5e2] transition hover:border-[#343b52] hover:text-white sm:min-h-0 sm:justify-start"
            >
              <GitCompareArrows className="h-3 w-3 shrink-0 text-[#9ca3b8]" />
              <span className="truncate">{t("setCompareB")}</span>
            </button>
            <button
              type="button"
              onClick={onOpenPresets}
              className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-md border border-[#242938] bg-[#181c27] px-2.5 py-1 text-xs font-medium text-[#d1d5e2] transition hover:border-[#343b52] hover:text-white sm:min-h-0 sm:justify-start"
            >
              <Bookmark className="h-3 w-3 shrink-0 text-[#9ca3b8]" />
              <span className="truncate">{t("savePreset")}</span>
            </button>
            <button
              type="button"
              onClick={onCopyShareLink}
              className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-md border border-[#242938] bg-[#181c27] px-2.5 py-1 text-xs font-medium text-[#d1d5e2] transition hover:border-[#343b52] hover:text-white sm:min-h-0 sm:justify-start"
            >
              {copiedFlag === "link" ? (
                <Check className="h-3 w-3 shrink-0 text-emerald-400" />
              ) : (
                <Share2 className="h-3 w-3 shrink-0 text-[#9ca3b8]" />
              )}
              <span className="truncate">
                {copiedFlag === "link" ? t("copied") : t("shareLink")}
              </span>
            </button>
          </div>
        </div>

        {/* Clean 9-Stat Rows (Settings -> Stats) */}
        <div className="divide-y divide-[#1e2330]">
          {ALL_CORE_STATS.map((statKey) => {
            const line = stats[statKey];
            const meta = STAT_META[statKey];
            const isTarget = highlightedStats.includes(statKey);
            const isExpanded = expandedStat === statKey;

            return (
              <div
                key={statKey}
                className={cn(isTarget && "bg-[#171b26]")}
              >
                <button
                  type="button"
                  onClick={() => setExpandedStat(isExpanded ? null : statKey)}
                  className="flex min-h-[46px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition hover:bg-[#1a1f2d] sm:min-h-0 sm:gap-3 sm:px-4"
                >
                  <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                    <span className={cn("h-2 w-2 shrink-0 rounded-full", meta.dotColor)} />
                    <span
                      className={cn(
                        "truncate text-xs sm:text-sm",
                        isTarget
                          ? "font-semibold text-[#f4f6fa]"
                          : "font-medium text-[#c5cbdc]"
                      )}
                    >
                      {meta.label[locale]}
                    </span>
                    {isTarget && (
                      <span className="shrink-0 rounded bg-[#e5a93b]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#e5a93b]">
                        TARGET
                      </span>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 font-mono tabular-nums sm:gap-2">
                    <span
                      className={cn(
                        "text-xs font-bold sm:text-sm",
                        isTarget ? "text-[#e5a93b]" : "text-[#f4f6fa]"
                      )}
                    >
                      {formatStatNumber(statKey, line.total)}
                    </span>
                    <span className="text-[11px] text-[#7c849b] sm:text-xs">
                      ({formatStatNumber(statKey, line.base)})
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5 text-[#6c748a]" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 text-[#6c748a]" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-[#1f2433] bg-[#0e1118] px-3.5 py-3 text-xs sm:px-4">
                    <div className="grid grid-cols-1 gap-y-1.5 font-mono tabular-nums sm:grid-cols-2 sm:gap-x-6">
                      <div className="flex justify-between">
                        <span className="text-[#7c849b]">Pan + Enchant</span>
                        <span className="text-[#e2e8f0]">
                          {formatStatNumber(statKey, line.sources.panAndEnchant)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#7c849b]">Shovel</span>
                        <span className="text-[#e2e8f0]">
                          {formatStatNumber(statKey, line.sources.shovel)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#7c849b]">Jewelry + Mut</span>
                        <span className="text-[#e2e8f0]">
                          {formatStatNumber(statKey, line.sources.jewelry)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#7c849b]">Flats (Pot/Qst)</span>
                        <span className="text-emerald-400">
                          +{formatStatNumber(statKey, line.flats)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#7c849b]">Museum Boost</span>
                        <span className="text-[#e2e8f0]">
                          +{line.sources.museumBoostPct}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#7c849b]">Runes & Trinket</span>
                        <span className="text-[#e2e8f0]">
                          +{line.sources.runesAndTrinketBoostPct}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#7c849b]">Other Boosts</span>
                        <span className="text-[#e2e8f0]">
                          +{line.sources.buffsBoostPct}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#7c849b]">Event Mult</span>
                        <span className="text-[#e5a93b]">
                          ×{line.eventMultiplier}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2.5 rounded-md border border-[#242938] bg-[#12151e] px-2.5 py-1.5 font-mono text-[11px] text-[#9ca3b8]">
                      ({line.base} + {line.flats}) ×{" "}
                      {(1 + line.boostsDecimal).toFixed(2)}
                      {line.eventMultiplier !== 1
                        ? ` × ${line.eventMultiplier}`
                        : ""}{" "}
                      = <strong className="text-[#f4f6fa]">{line.total}</strong>
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Secondary Utility Strip */}
        <div className="grid grid-cols-4 divide-x divide-[#242938] border-t border-[#242938] bg-[#0f121a] text-center font-mono text-xs tabular-nums">
          <div className="py-2.5">
            <p className="text-[10px] uppercase text-[#6c748a]">Toughness</p>
            <p className="mt-0.5 font-bold text-[#f4f6fa]">
              T{derived.totalToughness}
            </p>
          </div>
          <div className="py-2.5">
            <p className="text-[10px] uppercase text-[#6c748a]">Inventory</p>
            <p className="mt-0.5 font-bold text-[#f4f6fa]">
              {derived.totalInventorySize}
            </p>
          </div>
          <div className="py-2.5">
            <p className="text-[10px] uppercase text-[#6c748a]">WalkSpd</p>
            <p className="mt-0.5 font-bold text-[#f4f6fa]">
              +{derived.totalWalkspeed}
            </p>
          </div>
          <div className="py-2.5">
            <p className="text-[10px] uppercase text-[#6c748a]">Jump</p>
            <p className="mt-0.5 font-bold text-[#f4f6fa]">
              +{derived.totalJumpPower}
            </p>
          </div>
        </div>
      </div>

      {/* CLEAN GAMEPLAY DIAGNOSTICS CARD */}
      <div className="surface-card rounded-xl p-4">
        <h3 className="font-display text-sm font-bold text-[#f4f6fa]">
          {t("derivedTitle")}
        </h3>

        <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
          <div className="surface-inset rounded-lg p-3">
            <p className="text-[11px] text-[#8b93a8]">{t("digCliff")}</p>
            <p className="mt-1 font-mono text-base font-bold text-[#f4f6fa] tabular-nums">
              {derived.digsPerPan} digs{" "}
              <span className="text-xs font-normal text-[#8b93a8]">
                ({derived.digSecondsPerDig}s)
              </span>
            </p>
            <p className="mt-0.5 text-[11px] text-[#6c748a]">
              +{derived.capacityUntilNextDig.toLocaleString()} Cap margin
            </p>
          </div>

          <div className="surface-inset rounded-lg p-3">
            <p className="text-[11px] text-[#8b93a8]">{t("oresPerPan")}</p>
            <p className="mt-1 font-mono text-base font-bold text-[#f4f6fa] tabular-nums">
              ~{derived.avgOresPerPan} ores
            </p>
            <p className="mt-0.5 text-[11px] text-[#6c748a]">
              √Cap × 1.08
            </p>
          </div>

          <div className="surface-inset rounded-lg p-3">
            <p className="text-[11px] text-[#8b93a8]">{t("weightMult")}</p>
            <p className="mt-1 font-mono text-base font-bold text-[#f4f6fa] tabular-nums">
              ×{derived.weightMultiplier}
            </p>
          </div>

          <div className="surface-inset rounded-lg p-3">
            <p className="text-[11px] text-[#8b93a8]">{t("sellMult")}</p>
            <p className="mt-1 font-mono text-base font-bold text-[#e5a93b] tabular-nums">
              ×{derived.sellMultiplier}
            </p>
          </div>

          <div className="surface-inset rounded-lg p-3">
            <p className="text-[11px] text-[#8b93a8]">{t("modFraction")}</p>
            <p className="mt-1 font-mono text-base font-bold text-[#f4f6fa] tabular-nums">
              {derived.modifiedOreFractionPct}%
            </p>
          </div>

          <div className="surface-inset rounded-lg p-3">
            <p className="text-[11px] text-[#8b93a8]">{t("modLuckScore")}</p>
            <p className="mt-1 font-mono text-base font-bold text-[#f4f6fa] tabular-nums">
              {derived.modifierLuckScore}
            </p>
          </div>
        </div>

        {/* Shake Speed Bug Alert (only shown when actually triggered) */}
        {derived.shakeSpeedZone === "deadzone_slow" && (
          <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-rose-500/35 bg-[#24161a] p-3 text-xs text-rose-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <p className="leading-relaxed">
              {locale === "id"
                ? `Peringatan Shake Speed (${stats.shake_speed.total}%): Rentang 1000–1700% di dalam game lebih lambat dibanding 900–950%.`
                : `Shake Speed Deadzone (${stats.shake_speed.total}%): 1000–1700% shakes slower in-game than 900–950%.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
});
