"use client";

import { memo, useDeferredValue, useMemo, useState } from "react";
import { Bookmark, Check, PackageCheck, Search, Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type {
  EvaluatedBuild,
  Locale,
  MirahezeDataset,
  SavedBuildPreset,
} from "@/types/optimizer";
import { ALL_CORE_STATS } from "@/lib/stat-engine";
import { cn, formatCash, formatStatNumber, STAT_META } from "@/lib/utils";

export const BuildComparePanel = memo(function BuildComparePanel({
  buildA,
  buildB,
  dataset,
}: {
  buildA: EvaluatedBuild | null;
  buildB: EvaluatedBuild | null;
  dataset: MirahezeDataset;
}) {
  const locale = useLocale() as Locale;

  if (!buildA || !buildB) {
    return (
      <div className="surface-inset rounded-xl p-6 text-center text-sm text-[#8b93a8] sm:p-8">
        {locale === "id"
          ? 'Klik "Tandai Build A" dan "Tandai Build B" pada tab/panel Stats untuk membandingkan selisih seluruh 9 stat secara berdampingan.'
          : 'Click "Pin as Build A" and "Pin as Build B" in the Stats tab/panel to compare all 9 stats side-by-side.'}
      </div>
    );
  }

  const panA = dataset.pans.find((p) => p.id === buildA.loadout.panId)?.name;
  const panB = dataset.pans.find((p) => p.id === buildB.loadout.panId)?.name;

  return (
    <div className="overflow-hidden rounded-xl border border-[#242938] bg-[#12151e]">
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-[#242938] bg-[#0f121a] px-3.5 py-3 text-xs sm:px-4">
        <span className="font-semibold text-[#f4f6fa]">
          Build A ({buildA.label}) vs Build B ({buildB.label})
        </span>
        <span className="font-mono text-[11px] text-[#8b93a8] sm:text-xs">
          {panA} vs {panB}
        </span>
      </div>

      {/* MOBILE COMPARE LIST (< sm — ZERO HORIZONTAL SCROLL) */}
      <div className="divide-y divide-[#1e2330] sm:hidden">
        {ALL_CORE_STATS.map((stat) => {
          const a = buildA.stats[stat].total;
          const b = buildB.stats[stat].total;
          const diff = b - a;
          const pct = a > 0 ? ((diff / a) * 100).toFixed(1) : "—";
          return (
            <div key={stat} className="px-3.5 py-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-medium text-[#d1d5e2]">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      STAT_META[stat].dotColor
                    )}
                  />
                  {STAT_META[stat].label[locale]}
                </span>
                <span
                  className={cn(
                    "font-mono text-[11px] font-semibold tabular-nums",
                    diff > 0
                      ? "text-emerald-400"
                      : diff < 0
                        ? "text-rose-400"
                        : "text-[#6c748a]"
                  )}
                >
                  {diff > 0 ? "+" : ""}
                  {formatStatNumber(stat, diff)} ({diff > 0 ? "+" : ""}
                  {pct}%)
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between font-mono text-[11px] tabular-nums">
                <span className="text-[#8b93a8]">
                  A: {formatStatNumber(stat, a)}
                </span>
                <span className="font-bold text-[#f4f6fa]">
                  B: {formatStatNumber(stat, b)}
                </span>
              </div>
            </div>
          );
        })}

        <div className="px-3.5 py-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#d1d5e2]">Digs / Pan</span>
            <span
              className={cn(
                "font-mono text-[11px] font-semibold tabular-nums",
                buildB.derived.digsPerPan < buildA.derived.digsPerPan
                  ? "text-emerald-400"
                  : buildB.derived.digsPerPan > buildA.derived.digsPerPan
                    ? "text-rose-400"
                    : "text-[#6c748a]"
              )}
            >
              {buildB.derived.digsPerPan - buildA.derived.digsPerPan} digs
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between font-mono text-[11px] tabular-nums">
            <span className="text-[#8b93a8]">
              A: {buildA.derived.digsPerPan}
            </span>
            <span className="font-bold text-[#f4f6fa]">
              B: {buildB.derived.digsPerPan}
            </span>
          </div>
        </div>

        <div className="px-3.5 py-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#d1d5e2]">Est. Cash Cost</span>
            <span className="font-mono text-[11px] text-[#9ca3b8] tabular-nums">
              {buildB.derived.estimatedCashCost >=
              buildA.derived.estimatedCashCost
                ? "+"
                : "-"}
              {formatCash(
                Math.abs(
                  buildB.derived.estimatedCashCost -
                    buildA.derived.estimatedCashCost
                )
              )}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between font-mono text-[11px] tabular-nums">
            <span className="text-[#8b93a8]">
              A: {formatCash(buildA.derived.estimatedCashCost)}
            </span>
            <span className="font-bold text-[#f4f6fa]">
              B: {formatCash(buildB.derived.estimatedCashCost)}
            </span>
          </div>
        </div>
      </div>

      {/* DESKTOP COMPARE TABLE (sm+) */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[540px] text-left font-mono text-xs tabular-nums">
          <thead>
            <tr className="border-b border-[#242938] bg-[#141822] text-[11px] uppercase text-[#8b93a8]">
              <th className="px-4 py-2.5 font-sans">Stat</th>
              <th className="px-4 py-2.5">Build A</th>
              <th className="px-4 py-2.5">Build B</th>
              <th className="px-4 py-2.5">Delta (B - A)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e2330]">
            {ALL_CORE_STATS.map((stat) => {
              const a = buildA.stats[stat].total;
              const b = buildB.stats[stat].total;
              const diff = b - a;
              const pct = a > 0 ? ((diff / a) * 100).toFixed(1) : "—";
              return (
                <tr key={stat} className="hover:bg-[#171b26]">
                  <td className="px-4 py-2 font-sans font-medium text-[#d1d5e2]">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          STAT_META[stat].dotColor
                        )}
                      />
                      {STAT_META[stat].label[locale]}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-[#9ca3b8]">
                    {formatStatNumber(stat, a)}
                  </td>
                  <td className="px-4 py-2 font-bold text-[#f4f6fa]">
                    {formatStatNumber(stat, b)}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-2 font-semibold",
                      diff > 0
                        ? "text-emerald-400"
                        : diff < 0
                          ? "text-rose-400"
                          : "text-[#6c748a]"
                    )}
                  >
                    {diff > 0 ? "+" : ""}
                    {formatStatNumber(stat, diff)} ({diff > 0 ? "+" : ""}
                    {pct}%)
                  </td>
                </tr>
              );
            })}
            <tr className="hover:bg-[#171b26]">
              <td className="px-4 py-2 font-sans font-medium text-[#d1d5e2]">
                Digs / Pan
              </td>
              <td className="px-4 py-2 text-[#9ca3b8]">
                {buildA.derived.digsPerPan}
              </td>
              <td className="px-4 py-2 font-bold text-[#f4f6fa]">
                {buildB.derived.digsPerPan}
              </td>
              <td
                className={cn(
                  "px-4 py-2 font-semibold",
                  buildB.derived.digsPerPan < buildA.derived.digsPerPan
                    ? "text-emerald-400"
                    : buildB.derived.digsPerPan > buildA.derived.digsPerPan
                      ? "text-rose-400"
                      : "text-[#6c748a]"
                )}
              >
                {buildB.derived.digsPerPan - buildA.derived.digsPerPan} digs
              </td>
            </tr>
            <tr className="hover:bg-[#171b26]">
              <td className="px-4 py-2 font-sans font-medium text-[#d1d5e2]">
                Est. Cash Cost
              </td>
              <td className="px-4 py-2 text-[#9ca3b8]">
                {formatCash(buildA.derived.estimatedCashCost)}
              </td>
              <td className="px-4 py-2 font-bold text-[#f4f6fa]">
                {formatCash(buildB.derived.estimatedCashCost)}
              </td>
              <td className="px-4 py-2 text-[#9ca3b8]">
                {buildB.derived.estimatedCashCost >=
                buildA.derived.estimatedCashCost
                  ? "+"
                  : "-"}
                {formatCash(
                  Math.abs(
                    buildB.derived.estimatedCashCost -
                      buildA.derived.estimatedCashCost
                  )
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
});

export const SavedPresetsPanel = memo(function SavedPresetsPanel({
  presets,
  onLoadPreset,
  onDeletePreset,
  onSaveCurrent,
}: {
  presets: SavedBuildPreset[];
  onLoadPreset: (preset: SavedBuildPreset) => void;
  onDeletePreset: (id: string) => void;
  onSaveCurrent: (name: string) => void;
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations("optimizer");
  const [nameInput, setNameInput] = useState("");

  return (
    <div className="surface-inset space-y-4 rounded-xl p-3.5 sm:p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          placeholder={
            locale === "id"
              ? "Nama preset (misal: Exotic Night, Sell Swap)..."
              : "Preset name (e.g. Exotic Night, Sell Swap)..."
          }
          className="min-h-[40px] w-full flex-1 rounded-lg border border-[#2a3042] bg-[#12151e] px-3 py-2 text-xs text-[#f4f6fa] placeholder-[#6c748a] outline-none focus:border-[#e5a93b] sm:min-h-0 sm:min-w-[200px]"
        />
        <button
          type="button"
          onClick={() => {
            const clean = nameInput.trim();
            if (!clean) return;
            onSaveCurrent(clean);
            setNameInput("");
          }}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#e5a93b] px-3.5 py-2 text-xs font-bold text-[#0b0d12] transition hover:bg-[#f0ba52] sm:min-h-0"
        >
          <Bookmark className="h-3.5 w-3.5" />
          {t("savePreset")}
        </button>
      </div>

      {presets.length === 0 ? (
        <p className="py-4 text-center text-xs text-[#8b93a8]">
          {locale === "id"
            ? "Belum ada preset tersimpan. Simpan kombinasi aktif agar mudah dibuka ulang kapan saja."
            : "No saved presets yet. Save your current build to quickly switch or compare later."}
        </p>
      ) : (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {presets.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#242938] bg-[#12151e] p-3"
            >
              <button
                type="button"
                onClick={() => onLoadPreset(p)}
                className="min-w-0 flex-1 text-left"
              >
                <p className="truncate text-sm font-semibold text-[#f4f6fa] hover:text-[#e5a93b]">
                  {p.name}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[#7c849b]">
                  {p.loadout.panId} · {p.loadout.rings.length} rings ·{" "}
                  {p.loadout.qualityTier}
                </p>
              </button>
              <button
                type="button"
                onClick={() => onDeletePreset(p.id)}
                className="rounded-md p-1.5 text-[#6c748a] transition hover:bg-[#24161a] hover:text-rose-400"
                aria-label="Delete preset"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

export const OwnedInventoryModal = memo(function OwnedInventoryModal({
  open,
  onClose,
  dataset,
  ownedIds,
  onChangeOwned,
}: {
  open: boolean;
  onClose: () => void;
  dataset: MirahezeDataset;
  ownedIds: string[];
  onChangeOwned: (next: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [section, setSection] = useState<"pans" | "shovels" | "equipment">(
    "equipment"
  );

  const items = useMemo(
    () =>
      section === "pans"
        ? dataset.pans.map((p) => ({ id: p.id, name: p.name, sub: `Luck ${p.luck}` }))
        : section === "shovels"
          ? dataset.shovels.map((s) => ({
              id: s.id,
              name: s.name,
              sub: `T${s.toughness} · Str ${s.dig_strength}`,
            }))
          : dataset.equipment.map((e) => ({
              id: e.id,
              name: e.name,
              sub: `${e.slot.toUpperCase()} · ${e.rarity}`,
            })),
    [dataset, section]
  );

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => i.name.toLowerCase().includes(q));
  }, [items, deferredQuery]);

  if (!open) return null;

  const ownedSet = new Set(ownedIds);
  const toggle = (id: string) => {
    const next = new Set(ownedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChangeOwned(Array.from(next));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="My Inventory"
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border-t border-[#2a3042] bg-[#12151e] shadow-2xl sm:rounded-xl sm:border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[#242938] px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#f4f6fa]">
            <PackageCheck className="h-4 w-4 text-emerald-400" />
            My Inventory ({ownedIds.length} owned)
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-[#8b93a8] hover:bg-[#1f2433] hover:text-white sm:min-h-0 sm:min-w-0 sm:p-1"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3 p-4 pb-safe sm:pb-4">
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:flex-wrap">
            <div className="grid grid-cols-3 gap-1.5 sm:flex sm:gap-2">
              {(["equipment", "pans", "shovels"] as const).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSection(sec)}
                  className={cn(
                    "min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize transition sm:min-h-0",
                    section === sec
                      ? "border-[#e5a93b] bg-[#e5a93b]/15 text-[#e5a93b]"
                      : "border-[#2a3042] bg-[#181c27] text-[#9ca3b8] hover:text-white"
                  )}
                >
                  {sec}
                </button>
              ))}
            </div>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6c748a]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter item..."
                className="min-h-[38px] w-full rounded-lg border border-[#2a3042] bg-[#0b0d12] py-1.5 pl-8 pr-3 text-xs text-[#f4f6fa] outline-none focus:border-[#e5a93b] sm:min-h-0"
              />
            </div>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-y-auto sm:max-h-[50vh] sm:grid-cols-2 md:grid-cols-3">
            {filtered.map((item) => {
              const checked = ownedSet.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggle(item.id)}
                  className={cn(
                    "flex min-h-[48px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition sm:min-h-0",
                    checked
                      ? "border-emerald-500/50 bg-[#14231d] text-[#f4f6fa]"
                      : "border-[#242938] bg-[#181c27] text-[#c5cbdc] hover:border-[#343b52]"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{item.name}</p>
                    <p className="font-mono text-[10px] text-[#7c849b]">
                      {item.sub}
                    </p>
                  </div>
                  {checked && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});
