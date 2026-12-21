"use client";

import { memo, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Lock,
  MapPin,
  RotateCcw,
} from "lucide-react";
import { useLocale } from "next-intl";
import type {
  Locale,
  MirahezeDataset,
  ProgressionAreaId,
  QualityTier,
} from "@/types/optimizer";
import {
  ALL_AREA_IDS,
  ALL_PROGRESSION_AREAS,
  detectLinearStage,
  getAreasUpToStage,
  getAreaSystemUnlocks,
  isAreaFilteringActive,
  isEquipmentUnlocked,
  isMuseumOreUnlocked,
  isPanUnlocked,
  isShovelUnlocked,
  MAIN_PROGRESSION_AREAS,
} from "@/lib/areas";
import { cn } from "@/lib/utils";

export const AreaProgressionSelector = memo(function AreaProgressionSelector({
  unlockedAreas,
  enforceAreaSystems,
  includeLimited,
  qualityTier,
  includeMutations,
  dataset,
  onChangeUnlockedAreas,
  onChangeEnforceAreaSystems,
  onToggleIncludeLimited,
}: {
  unlockedAreas: ProgressionAreaId[];
  enforceAreaSystems: boolean;
  includeLimited: boolean;
  qualityTier: QualityTier;
  includeMutations: boolean;
  dataset: MirahezeDataset;
  onChangeUnlockedAreas: (next: ProgressionAreaId[]) => void;
  onChangeEnforceAreaSystems: (next: boolean) => void;
  onToggleIncludeLimited?: (next: boolean) => void;
}) {
  const locale = useLocale() as Locale;
  const isId = locale === "id";
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isRestricted = isAreaFilteringActive(unlockedAreas);
  const unlockedSet = useMemo(
    () => (isRestricted ? new Set<ProgressionAreaId>(unlockedAreas) : null),
    [isRestricted, unlockedAreas]
  );
  const linear = useMemo(
    () => detectLinearStage(unlockedAreas),
    [unlockedAreas]
  );
  const unlocks = useMemo(
    () => getAreaSystemUnlocks(unlockedAreas, enforceAreaSystems),
    [unlockedAreas, enforceAreaSystems]
  );

  // Select value string for the compact quick stage dropdown
  const selectValue = !isRestricted
    ? "all"
    : linear && !linear.includeVoid
      ? `stage:${linear.stage}`
      : "custom";

  // Live available item counts when restricted
  const poolCounts = useMemo(() => {
    if (!unlockedSet) return null;
    const pans = dataset.pans.filter(
      (p) => (includeLimited || !p.isLimited) && isPanUnlocked(p, unlockedSet)
    ).length;
    const shovels = dataset.shovels.filter(
      (s) =>
        (includeLimited || !s.isLimited) && isShovelUnlocked(s, unlockedSet)
    ).length;
    const equipment = dataset.equipment.filter(
      (e) =>
        (includeLimited || !e.isLimited) && isEquipmentUnlocked(e, unlockedSet)
    ).length;
    const ores = dataset.museumOres.filter(
      (o) =>
        (includeLimited || !o.isLimited) && isMuseumOreUnlocked(o, unlockedSet)
    ).length;
    return { pans, shovels, equipment, ores };
  }, [dataset, unlockedSet, includeLimited]);

  const handleStageSelect = (val: string) => {
    if (val === "all") {
      onChangeUnlockedAreas([]);
      return;
    }
    if (val.startsWith("stage:")) {
      const stageNum = Number(val.slice(6));
      if (stageNum >= 1 && stageNum <= 10) {
        onChangeUnlockedAreas(getAreasUpToStage(stageNum, false));
      }
    }
  };

  const toggleArea = (areaId: ProgressionAreaId) => {
    const current = isRestricted ? new Set(unlockedAreas) : new Set(ALL_AREA_IDS);
    if (current.has(areaId)) {
      // Never allow 0 unlocked areas — keep at least Rubble Creek
      if (current.size <= 1) return;
      current.delete(areaId);
    } else {
      current.add(areaId);
    }
    const next = ALL_AREA_IDS.filter((id) => current.has(id));
    onChangeUnlockedAreas(next.length === ALL_AREA_IDS.length ? [] : next);
  };

  const lockedSystemNotes: string[] = [];
  if (isRestricted && enforceAreaSystems) {
    if (!unlocks.panEnchantsUnlocked) {
      lockedSystemNotes.push(
        isId ? "Pan Enchant → Fortune River" : "Pan Enchant → Fortune River"
      );
    }
    if (!unlocks.shovelEnchantsUnlocked) {
      lockedSystemNotes.push(
        isId ? "Shovel Enchant → Crystal Caverns" : "Shovel Enchant → Crystal Caverns"
      );
    }
    if (!unlocks.magmaForge6StarUnlocked && qualityTier === "max6") {
      lockedSystemNotes.push(
        isId ? "6★ Forge → Magma Furnace (pakai 5★)" : "6★ Forge → Magma Furnace (using 5★)"
      );
    }
    if (!unlocks.mutationsUnlocked && includeMutations) {
      lockedSystemNotes.push(
        isId ? "Mutasi → Frozen Peak" : "Mutations → Frozen Peak"
      );
    }
  }

  return (
    <div
      data-tour="areas"
      className="space-y-2.5 border-t border-[#1e2330] pt-3 text-xs"
    >
      {/* COMPACT 1-ROW PROGRESSION SELECTOR */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2.5">
          <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#d1d5e2]">
            <MapPin className="h-3.5 w-3.5 text-[#e5a93b]" />
            {isId ? "Area Terbuka" : "Unlocked Areas"}
          </span>

          <select
            aria-label={isId ? "Pilih progres area terbuka" : "Select unlocked area stage"}
            value={selectValue}
            onChange={(e) => handleStageSelect(e.target.value)}
            className={cn(
              "min-h-[38px] w-full min-w-0 flex-1 rounded-lg border bg-[#0b0d12] px-2.5 py-1.5 text-xs font-semibold outline-none transition focus:border-[#e5a93b] sm:min-h-0 sm:max-w-[390px]",
              isRestricted
                ? "border-[#e5a93b]/55 text-[#f4f6fa]"
                : "border-[#2a3042] text-[#d1d5e2]"
            )}
          >
            <option value="all">
              {isId
                ? "★ Semua Area (Endgame · 10 Area + The Void)"
                : "★ All Areas (Endgame · 10 Areas + The Void)"}
            </option>
            {MAIN_PROGRESSION_AREAS.map((area) => (
              <option key={area.id} value={`stage:${area.stage}`}>
                {isId
                  ? `${area.stage === 1 ? "1. " : `1–${area.stage}. s/d `}${area.shortName.id} (${area.unlockReq.id} · ${area.toughnessRange})`
                  : `${area.stage === 1 ? "1. " : `1–${area.stage}. Up to `}${area.shortName.en} (${area.unlockReq.en} · ${area.toughnessRange})`}
              </option>
            ))}
            {selectValue === "custom" && (
              <option value="custom">
                {isId
                  ? `Custom (${unlockedAreas.length} Area dipilih)`
                  : `Custom (${unlockedAreas.length} Areas selected)`}
              </option>
            )}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          {isRestricted && (
            <button
              type="button"
              onClick={() => onChangeUnlockedAreas([])}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#2a3042] bg-[#181c27] px-2.5 py-1 text-xs font-medium text-[#9ca3b8] transition hover:border-[#3b435c] hover:text-[#f4f6fa] sm:min-h-0"
              title={isId ? "Reset ke semua area" : "Reset to all areas"}
            >
              <RotateCcw className="h-3 w-3" />
              {isId ? "Semua" : "All"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className={cn(
              "inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold transition sm:min-h-0 sm:flex-none",
              drawerOpen
                ? "border-[#e5a93b] bg-[#e5a93b]/15 text-[#e5a93b]"
                : "border-[#2a3042] bg-[#181c27] text-[#d1d5e2] hover:border-[#3b435c]"
            )}
          >
            {isId ? "Pilih Manual" : "Custom Areas"}
            {drawerOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* LIVE RESTRICTED AREA POOL SUMMARY & SYSTEM GATES */}
      {isRestricted && poolCounts && (
        <div className="flex flex-col gap-1.5 rounded-lg border border-[#e5a93b]/35 bg-[#171510] px-3 py-2 text-[11px] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="font-mono text-[#d8ccb5] tabular-nums">
            <span className="font-semibold text-[#e5a93b]">
              {isId ? "Pool Area:" : "Area Pool:"}
            </span>{" "}
            {poolCounts.pans} Pan · {poolCounts.shovels} Shovel ·{" "}
            {poolCounts.equipment} Equipment · {poolCounts.ores}{" "}
            {isId ? "Ore Museum" : "Museum Ores"}
          </div>

          {lockedSystemNotes.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {lockedSystemNotes.map((note) => (
                <span
                  key={note}
                  className="inline-flex items-center gap-1 rounded bg-[#241f15] px-1.5 py-0.5 font-mono text-[10px] text-[#e5a93b]"
                >
                  <Lock className="h-2.5 w-2.5" />
                  {note}
                </span>
              ))}
              {includeLimited && onToggleIncludeLimited && (
                <button
                  type="button"
                  onClick={() => onToggleIncludeLimited(false)}
                  className="inline-flex items-center gap-1 rounded border border-[#3b3324] bg-[#241f15] px-1.5 py-0.5 font-mono text-[10px] text-[#d8ccb5] transition hover:border-[#e5a93b] hover:text-[#e5a93b]"
                >
                  {isId ? "Sembunyikan Item Event" : "Hide Event Items"}
                </button>
              )}
            </div>
          )}
          {lockedSystemNotes.length === 0 &&
            includeLimited &&
            onToggleIncludeLimited && (
              <button
                type="button"
                onClick={() => onToggleIncludeLimited(false)}
                className="inline-flex w-fit items-center gap-1 rounded border border-[#3b3324] bg-[#241f15] px-1.5 py-0.5 font-mono text-[10px] text-[#d8ccb5] transition hover:border-[#e5a93b] hover:text-[#e5a93b]"
              >
                {isId ? "Sembunyikan Item Event" : "Hide Event Items"}
              </button>
            )}
        </div>
      )}

      {/* EXPANDABLE CUSTOM AREA CHECKLIST DRAWER */}
      {drawerOpen && (
        <div className="space-y-3 rounded-xl border border-[#242938] bg-[#0e1118] p-3.5">
          {/* Quick Progression Presets */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#9ca3b8]">
              {isId
                ? "Pilih cepat tahap progres atau centang area satu per satu:"
                : "Pick a progression milestone or toggle individual unlocked areas:"}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  [isId ? "Pemula (1)" : "Starter (1)", getAreasUpToStage(1)],
                  [isId ? "Early (1–3)" : "Early (1–3)", getAreasUpToStage(3)],
                  [isId ? "Mid (1–5)" : "Mid (1–5)", getAreasUpToStage(5)],
                  [isId ? "Late (1–7)" : "Late (1–7)", getAreasUpToStage(7)],
                  [isId ? "Semua Area" : "All Areas", []],
                ] as [string, ProgressionAreaId[]][]
              ).map(([lbl, list]) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => onChangeUnlockedAreas(list)}
                  className="min-h-[30px] rounded-md border border-[#2a3042] bg-[#181c27] px-2.5 py-0.5 text-[11px] font-medium text-[#d1d5e2] transition hover:border-[#e5a93b] hover:text-[#e5a93b] sm:min-h-0"
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* 11-Area Checklist Grid */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_PROGRESSION_AREAS.map((area) => {
              const checked = !isRestricted || Boolean(unlockedSet?.has(area.id));
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => toggleArea(area.id)}
                  className={cn(
                    "flex min-h-[48px] items-start justify-between gap-2 rounded-lg border px-3 py-2 text-left transition",
                    checked
                      ? "border-[#e5a93b]/55 bg-[#211d15] text-[#f4f6fa]"
                      : "border-[#242938] bg-[#12151e] text-[#7c849b] hover:border-[#343b52] hover:text-[#c5cbdc]"
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-semibold">
                        {area.name[locale]}
                      </span>
                      <span className="shrink-0 rounded bg-[#181c27] px-1.5 py-0.5 font-mono text-[10px] text-[#9ca3b8]">
                        {area.toughnessRange}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-[#8b93a8]">
                      {area.unlockReq[locale]} · {area.systemUnlocks[locale][0]}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                      checked
                        ? "border-[#e5a93b] bg-[#e5a93b] text-[#0b0d12]"
                        : "border-[#343b52] bg-[#0b0d12]"
                    )}
                  >
                    {checked && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>

          {/* System Gate Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1e2330] pt-2.5">
            <label className="flex cursor-pointer items-center gap-2 text-[11px] text-[#c5cbdc]">
              <input
                type="checkbox"
                checked={enforceAreaSystems}
                onChange={(e) => onChangeEnforceAreaSystems(e.target.checked)}
                className="accent-[#e5a93b]"
              />
              {isId
                ? "Batasi sistem otomatis sesuai area (Pan Enchant di Fortune River, Shovel Enchant di Crystal Caverns, 6★ di Magma Furnace, Mutasi di Frozen Peak)"
                : "Auto-enforce area system unlocks (Pan Enchant @ Fortune River, Shovel Enchant @ Crystal Caverns, 6★ @ Magma Furnace, Mutations @ Frozen Peak)"}
            </label>
          </div>
        </div>
      )}
    </div>
  );
});
