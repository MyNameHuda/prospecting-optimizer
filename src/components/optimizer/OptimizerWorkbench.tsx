"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  BarChart3,
  Bookmark,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  GitCompareArrows,
  HelpCircle,
  Lock,
  PackageCheck,
  Pickaxe,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type {
  BuffConfig,
  BuildLoadout,
  CoreStatKey,
  EvaluatedBuild,
  Locale,
  MirahezeDataset,
  OptimizerMode,
  OptimizerRequest,
  PinnedSlots,
  ProgressionAreaId,
  QualityTier,
  SavedBuildPreset,
  StatThreshold,
} from "@/types/optimizer";
import {
  ALL_AREA_IDS,
  AREA_META_BY_ID,
  detectLinearStage,
  getAreasUpToStage,
  isAreaFilteringActive,
  isPermanentBuffUnlocked,
} from "@/lib/areas";
import {
  ALL_CORE_STATS,
  DEFAULT_BUFF_CONFIG,
  evaluateLoadout,
} from "@/lib/stat-engine";
import { generateTop5Builds } from "@/lib/optimizer-engine";
import { StatBreakdownPanel } from "./StatBreakdownPanel";
import { EquipmentLoadoutView, MuseumLoadoutView } from "./VisualLoadoutGrid";
import {
  BuildComparePanel,
  OwnedInventoryModal,
  SavedPresetsPanel,
} from "./BuildCompareAndPresets";
import {
  OptimizerSpotlightTour,
  WelcomeTourBanner,
} from "@/components/tutorial/OptimizerTour";
import { AreaProgressionSelector } from "./AreaProgressionSelector";
import { cn, formatCash, formatStatNumber, STAT_META } from "@/lib/utils";

const PRESETS_KEY = "prospecting_opt_presets_v2";
const OWNED_KEY = "prospecting_opt_owned_v2";
const AREAS_KEY = "prospecting_opt_areas_v1";

function parseAreaQueryParam(raw: string | null): ProgressionAreaId[] | null {
  if (!raw) return null;
  const clean = raw.trim().toLowerCase();
  if (clean === "all") return [];
  if (clean.startsWith("stage:")) {
    const n = Number(clean.slice(6));
    if (n >= 1 && n <= 10) return getAreasUpToStage(n, false);
  }
  if (clean.includes(",")) {
    const valid = clean
      .split(",")
      .map((s) => s.trim() as ProgressionAreaId)
      .filter((id) => id in AREA_META_BY_ID);
    return valid.length > 0 ? valid : null;
  }
  if (clean in AREA_META_BY_ID) {
    const meta = AREA_META_BY_ID[clean as ProgressionAreaId];
    return meta.isSpecial ? ALL_AREA_IDS : getAreasUpToStage(meta.stage, false);
  }
  return null;
}

type WorkspaceTab = "equipment" | "stats" | "museum" | "compare" | "presets";
type BuffPreset = "gear" | "standard" | "full";

const BUDGET_OPTIONS: { label: string; value: number | null }[] = [
  { label: "Unlimited", value: null },
  { label: "$50M (Early-Mid)", value: 50_000_000 },
  { label: "$1B (Mid)", value: 1_000_000_000 },
  { label: "$25B (Late)", value: 25_000_000_000 },
  { label: "$1T (Endgame)", value: 1_000_000_000_000 },
  { label: "$100T (Ultra)", value: 100_000_000_000_000 },
];

function parseInitialMode(raw: string | null): OptimizerMode {
  if (raw === "threshold" || raw === "autofill") return raw;
  return "single";
}

function parseInitialTargetStats(
  searchParams: ReturnType<typeof useSearchParams>
): CoreStatKey[] {
  const validSet = new Set<string>(ALL_CORE_STATS);
  const rawList = searchParams.get("stats");
  if (rawList) {
    const parsed = rawList
      .split(",")
      .map((s) => s.trim())
      .filter((s): s is CoreStatKey => validSet.has(s));
    const dedup = Array.from(new Set(parsed));
    if (dedup.length > 0) return dedup;
  }
  const rawSingle = searchParams.get("stat");
  if (rawSingle && validSet.has(rawSingle)) {
    return [rawSingle as CoreStatKey];
  }
  // Legacy ?mode=hybrid URL support maps seamlessly to balanced Stat Max selection
  if (searchParams.get("mode") === "hybrid") {
    return ["luck", "capacity", "dig_strength"];
  }
  return ["luck"];
}

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

export function OptimizerWorkbench({
  dataset,
}: {
  dataset: MirahezeDataset;
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations("optimizer");
  const searchParams = useSearchParams();

  // --- OPTIMIZER REQUEST STATE ---
  const [mode, setMode] = useState<OptimizerMode>(() =>
    parseInitialMode(searchParams.get("mode"))
  );
  const [selectedStats, setSelectedStats] = useState<CoreStatKey[]>(() =>
    parseInitialTargetStats(searchParams)
  );
  const primaryStat: CoreStatKey = selectedStats[0] ?? "luck";
  const [thresholds, setThresholds] = useState<StatThreshold[]>([
    { stat: "size_boost", minValue: 500 },
  ]);

  const toggleTargetStat = useCallback((stat: CoreStatKey) => {
    setSelectedStats((prev) => {
      if (prev.includes(stat)) {
        if (prev.length <= 1) return prev;
        return prev.filter((s) => s !== stat);
      }
      return [...prev, stat];
    });
  }, []);

  const [ringSlots, setRingSlots] = useState<number>(8);
  const [allowDuplicateRings, setAllowDuplicateRings] = useState<boolean>(true);
  const [qualityTier, setQualityTier] = useState<QualityTier>("max6");
  const [includeMutations, setIncludeMutations] = useState<boolean>(true);
  const [includeLimited, setIncludeLimited] = useState<boolean>(
    () => searchParams.get("limited") !== "0"
  );
  const [minToughness, setMinToughness] = useState<number>(1);
  const [maxBudgetCash, setMaxBudgetCash] = useState<number | null>(null);
  const [ownedOnlyMode, setOwnedOnlyMode] = useState<boolean>(false);
  const [ownedItemIds, setOwnedItemIds] = useState<string[]>([]);
  const [unlockedAreas, setUnlockedAreas] = useState<ProgressionAreaId[]>(() => {
    const fromUrl = parseAreaQueryParam(searchParams.get("area"));
    return fromUrl ?? [];
  });
  const [enforceAreaSystems, setEnforceAreaSystems] = useState<boolean>(true);
  const [inventoryModalOpen, setInventoryModalOpen] = useState<boolean>(false);
  const [advancedOpen, setAdvancedOpen] = useState<boolean>(false);
  const [tourOpen, setTourOpen] = useState<boolean>(
    () => searchParams.get("tour") === "1"
  );

  useEffect(() => {
    if (searchParams.get("tour") === "1") {
      setTourOpen(true);
    }
  }, [searchParams]);

  const [pinned, setPinned] = useState<PinnedSlots>(() => {
    const pinType = searchParams.get("pinType");
    const pinId = searchParams.get("pinId");
    if (!pinType || !pinId) return {};
    if (pinType === "pan") return { panId: pinId };
    if (pinType === "shovel") return { shovelId: pinId };
    if (pinType === "panEnchant") return { panEnchantId: pinId };
    if (pinType === "shovelEnchant") return { shovelEnchantId: pinId };
    if (pinType === "trinket") return { trinketId: pinId };
    if (pinType === "necklace") return { necklaceId: pinId };
    if (pinType === "charm") return { charmId: pinId };
    if (pinType === "ring") return { ringIds: [pinId] };
    return {};
  });

  const [buffs, setBuffs] = useState<BuffConfig>(DEFAULT_BUFF_CONFIG);

  // Active sub-views
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>("equipment");
  const [selectedRankIdx, setSelectedRankIdx] = useState<number>(0);
  const [manualLoadout, setManualLoadout] = useState<BuildLoadout | null>(null);
  const [compareA, setCompareA] = useState<EvaluatedBuild | null>(null);
  const [compareB, setCompareB] = useState<EvaluatedBuild | null>(null);
  const [presets, setPresets] = useState<SavedBuildPreset[]>([]);
  const [copiedFlag, setCopiedFlag] = useState<"link" | "discord" | null>(null);

  useEffect(() => {
    try {
      const savedP = localStorage.getItem(PRESETS_KEY);
      if (savedP) setPresets(JSON.parse(savedP));
      const savedO = localStorage.getItem(OWNED_KEY);
      if (savedO) setOwnedItemIds(JSON.parse(savedO));
      // Restore saved unlocked areas only when URL did not explicitly specify ?area=
      if (!searchParams.get("area")) {
        const savedA = localStorage.getItem(AREAS_KEY);
        if (savedA) {
          const parsed = JSON.parse(savedA);
          if (Array.isArray(parsed)) {
            const valid = parsed.filter(
              (id): id is ProgressionAreaId =>
                typeof id === "string" && id in AREA_META_BY_ID
            );
            setUnlockedAreas(valid);
          }
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [searchParams]);

  const persistUnlockedAreas = useCallback((next: ProgressionAreaId[]) => {
    setUnlockedAreas(next);
    try {
      localStorage.setItem(AREAS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const persistOwned = (next: string[]) => {
    setOwnedItemIds(next);
    try {
      localStorage.setItem(OWNED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  // Derive Quick Buff Profile status
  const activeBuffProfile: BuffPreset | "custom" =
    !buffs.includeMuseum &&
    !buffs.includeRunes &&
    !buffs.includeTrinket &&
    !buffs.includePermanentBuffs &&
    !buffs.includeTemporaryBuffs
      ? "gear"
      : buffs.includeMuseum &&
          buffs.includeRunes &&
          buffs.includeTrinket &&
          buffs.includePermanentBuffs &&
          !buffs.includeTemporaryBuffs
        ? "standard"
        : buffs.includeMuseum &&
            buffs.includeRunes &&
            buffs.includeTrinket &&
            buffs.includePermanentBuffs &&
            buffs.includeTemporaryBuffs
          ? "full"
          : "custom";

  const applyBuffProfile = (profile: BuffPreset) => {
    if (profile === "gear") {
      setBuffs((prev) => ({
        ...prev,
        includeMuseum: false,
        includeRunes: false,
        includeTrinket: false,
        includePermanentBuffs: false,
        includeTemporaryBuffs: false,
      }));
    } else if (profile === "standard") {
      setBuffs((prev) => ({
        ...prev,
        includeMuseum: true,
        includeRunes: true,
        includeTrinket: true,
        includePermanentBuffs: true,
        includeTemporaryBuffs: false,
      }));
    } else {
      setBuffs((prev) => ({
        ...prev,
        includeMuseum: true,
        includeRunes: true,
        includeTrinket: true,
        includePermanentBuffs: true,
        includeTemporaryBuffs: true,
        totemIds:
          prev.totemIds.length > 0
            ? prev.totemIds
            : ["luck-totem", "strength-totem"],
        friendsOnline: prev.friendsOnline > 0 ? prev.friendsOnline : 5,
        xpCookieActive: true,
        meteorShowerActive: true,
      }));
    }
  };

  // Debounce continuous slider/numeric inputs (85ms) so dragging stays locked at 60 FPS
  const debouncedMinToughness = useDebouncedValue(minToughness, 85);
  const debouncedThresholds = useDebouncedValue(thresholds, 85);

  const request: OptimizerRequest = useMemo(
    () => ({
      mode,
      primaryStat,
      targetStats: selectedStats,
      thresholds: mode === "threshold" ? debouncedThresholds : [],
      ringSlots,
      allowDuplicateRings,
      qualityTier,
      includeMutations,
      allowedMutationIds: [],
      includeLimited,
      maxBudgetCash,
      minToughness: debouncedMinToughness,
      ownedOnlyMode,
      ownedItemIds,
      unlockedAreas,
      enforceAreaSystems,
      pinned,
      buffs,
    }),
    [
      mode,
      primaryStat,
      selectedStats,
      debouncedThresholds,
      ringSlots,
      allowDuplicateRings,
      qualityTier,
      includeMutations,
      includeLimited,
      maxBudgetCash,
      debouncedMinToughness,
      ownedOnlyMode,
      ownedItemIds,
      unlockedAreas,
      enforceAreaSystems,
      pinned,
      buffs,
    ]
  );

  // React concurrent deferred value keeps UI interactions responsive even on low-end mobile devices
  const deferredRequest = useDeferredValue(request);

  const top5Builds = useMemo(
    () => generateTop5Builds(deferredRequest, dataset),
    [deferredRequest, dataset]
  );

  useEffect(() => {
    setManualLoadout(null);
    setSelectedRankIdx(0);
  }, [deferredRequest]);

  const activeBuild: EvaluatedBuild = useMemo(() => {
    const baseChoice = top5Builds[selectedRankIdx] ?? top5Builds[0];
    if (!manualLoadout) return baseChoice;
    const areaRestricted = isAreaFilteringActive(unlockedAreas);
    const unlockedSet = areaRestricted ? new Set(unlockedAreas) : null;
    const effectiveBuffs = unlockedSet
      ? {
          ...buffs,
          permanentBuffIds: buffs.permanentBuffIds.filter((id) => {
            const pb = dataset.permanentBuffs.find((b) => b.id === id);
            return !pb || isPermanentBuffUnlocked(pb, unlockedSet);
          }),
        }
      : buffs;
    const ev = evaluateLoadout(manualLoadout, effectiveBuffs, dataset);
    return {
      ...baseChoice,
      loadout: manualLoadout,
      stats: ev.stats,
      derived: ev.derived,
      label: `${baseChoice.label} (Edited)`,
    };
  }, [top5Builds, selectedRankIdx, manualLoadout, buffs, dataset, unlockedAreas]);

  const highlightedStats: CoreStatKey[] = useMemo(() => {
    const set = new Set<CoreStatKey>(selectedStats);
    if (mode === "threshold") {
      for (const th of debouncedThresholds) {
        if (th.stat !== "toughness" && th.stat !== "inventory_size") {
          set.add(th.stat);
        }
      }
    }
    return Array.from(set);
  }, [mode, selectedStats, debouncedThresholds]);

  const handleTogglePin = useCallback(
    (
      slot:
        | "panId"
        | "panEnchantId"
        | "trinketId"
        | "shovelId"
        | "shovelEnchantId"
        | "necklaceId"
        | "charmId"
        | "ring",
      value: string | null,
      ringIdx?: number
    ) => {
      setPinned((prev) => {
        if (slot === "ring" && ringIdx !== undefined) {
          const nextRings = [...(prev.ringIds ?? Array(ringSlots).fill(null))];
          while (nextRings.length < ringSlots) nextRings.push(null);
          nextRings[ringIdx] = nextRings[ringIdx] ? null : value;
          return { ...prev, ringIds: nextRings };
        }
        if (slot === "ring") return prev;
        const cur = prev[slot];
        const next = { ...prev };
        if (cur) delete next[slot];
        else if (value) next[slot] = value;
        return next;
      });
    },
    [ringSlots]
  );

  const handleUpdateLoadout = useCallback((next: BuildLoadout) => {
    setManualLoadout(next);
  }, []);

  const handleSetCompareA = useCallback(() => {
    setCompareA(activeBuild);
    setCompareB((curB) => {
      if (curB) setWorkspaceTab("compare");
      return curB;
    });
  }, [activeBuild]);

  const handleSetCompareB = useCallback(() => {
    setCompareB(activeBuild);
    setWorkspaceTab("compare");
  }, [activeBuild]);

  const handleOpenPresets = useCallback(() => {
    setWorkspaceTab("presets");
  }, []);

  const pinnedCount =
    (pinned.panId ? 1 : 0) +
    (pinned.panEnchantId ? 1 : 0) +
    (pinned.trinketId ? 1 : 0) +
    (pinned.shovelId ? 1 : 0) +
    (pinned.shovelEnchantId ? 1 : 0) +
    (pinned.necklaceId ? 1 : 0) +
    (pinned.charmId ? 1 : 0) +
    (pinned.ringIds?.filter(Boolean).length ?? 0);

  const copyShareLink = useCallback(async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    if (selectedStats.length > 1) {
      url.searchParams.set("stats", selectedStats.join(","));
      url.searchParams.delete("stat");
    } else {
      url.searchParams.set("stat", primaryStat);
      url.searchParams.delete("stats");
    }
    url.searchParams.set("pinType", "pan");
    url.searchParams.set("pinId", activeBuild.loadout.panId);
    if (isAreaFilteringActive(unlockedAreas)) {
      const linear = detectLinearStage(unlockedAreas);
      if (linear && !linear.includeVoid) {
        url.searchParams.set("area", `stage:${linear.stage}`);
      } else {
        url.searchParams.set("area", unlockedAreas.join(","));
      }
    } else {
      url.searchParams.delete("area");
    }
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedFlag("link");
      setTimeout(() => setCopiedFlag(null), 1800);
    } catch {
      // ignore
    }
  }, [mode, primaryStat, selectedStats, activeBuild.loadout.panId, unlockedAreas]);

  const copyDiscordSummary = useCallback(async () => {
    const l = activeBuild.loadout;
    const panName = dataset.pans.find((p) => p.id === l.panId)?.name ?? l.panId;
    const shvName =
      dataset.shovels.find((s) => s.id === l.shovelId)?.name ?? l.shovelId;
    const peName =
      dataset.panEnchants.find((e) => e.id === l.panEnchantId)?.name ?? "None";
    const seName =
      dataset.shovelEnchants.find((e) => e.id === l.shovelEnchantId)?.name ??
      "None";
    const eqMap = new Map(dataset.equipment.map((e) => [e.id, e.name]));
    const mutMap = new Map(dataset.equipmentMutations.map((m) => [m.id, m.name]));

    const ringSummary = l.rings
      .map((r) =>
        `${mutMap.get(r.mutationId) ?? ""} ${eqMap.get(r.itemId) ?? r.itemId}`.trim()
      )
      .join(", ");

    const text = [
      `**Prospecting! Build — ${activeBuild.label}** (${l.qualityTier.toUpperCase()})`,
      `• **Pan:** ${panName} [${peName}] | **Shovel:** ${shvName} [${seName}]`,
      `• **Necklace:** ${l.necklaceId ? `${mutMap.get(l.necklaceMutationId)} ${eqMap.get(l.necklaceId)}` : "None"}`,
      `• **Charm:** ${l.charmId ? `${mutMap.get(l.charmMutationId)} ${eqMap.get(l.charmId)}` : "None"}`,
      `• **Rings (${l.rings.length}):** ${ringSummary}`,
      `**Stats [Total (Base)]:**`,
      `Luck: ${formatStatNumber("luck", activeBuild.stats.luck.total)} (${formatStatNumber("luck", activeBuild.stats.luck.base)}) | Cap: ${formatStatNumber("capacity", activeBuild.stats.capacity.total)} | Dig Str: ${formatStatNumber("dig_strength", activeBuild.stats.dig_strength.total)} (${activeBuild.derived.digsPerPan} digs/pan)`,
      `Size: ${formatStatNumber("size_boost", activeBuild.stats.size_boost.total)} (×${activeBuild.derived.weightMultiplier}) | Sell: ${formatStatNumber("sell_boost", activeBuild.stats.sell_boost.total)} (×${activeBuild.derived.sellMultiplier}) | Mod: ${formatStatNumber("modifier_boost", activeBuild.stats.modifier_boost.total)}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedFlag("discord");
      setTimeout(() => setCopiedFlag(null), 1800);
    } catch {
      // ignore
    }
  }, [activeBuild, dataset]);

  const savePreset = useCallback(
    (name: string) => {
      const newPreset: SavedBuildPreset = {
        id: `preset-${Date.now()}`,
        name,
        createdAt: new Date().toISOString(),
        loadout: activeBuild.loadout,
        buffs,
      };
      setPresets((prev) => {
        const next = [newPreset, ...prev];
        try {
          localStorage.setItem(PRESETS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [activeBuild.loadout, buffs]
  );

  const deletePreset = useCallback((id: string) => {
    setPresets((prev) => {
      const next = prev.filter((p) => p.id !== id);
      try {
        localStorage.setItem(PRESETS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const loadPreset = useCallback((p: SavedBuildPreset) => {
    setBuffs(p.buffs);
    setManualLoadout(p.loadout);
    setWorkspaceTab("equipment");
  }, []);

  return (
    <div className="space-y-5">
      {/* CLEAN COMPACT WORKSPACE HEADER — NO BLOATED GRADIENT HERO */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-[#f4f6fa] sm:text-2xl">
            {t("heroTitle")}
          </h1>
          <p className="mt-0.5 text-xs text-[#8b93a8] sm:text-sm">
            {locale === "id"
              ? "Tentukan target stat — mesin kombinasi otomatis meracik Top 5 build terbaik berdasarkan data resmi Miraheze."
              : "Choose your target stat — the solver computes the Top 5 optimal combinations from live Miraheze data."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-end">
          {pinnedCount > 0 && (
            <button
              type="button"
              onClick={() => setPinned({})}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-rose-500/35 bg-[#24161a] px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20 sm:min-h-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t("resetPins")} ({pinnedCount})
            </button>
          )}
          <button
            type="button"
            data-tour="tour-trigger"
            onClick={() => setTourOpen(true)}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-[#2a3042] bg-[#181c27] px-3 py-1.5 text-xs font-semibold text-[#d1d5e2] transition hover:border-[#e5a93b] hover:text-[#e5a93b] sm:min-h-0"
          >
            <HelpCircle className="h-3.5 w-3.5 text-[#e5a93b]" />
            {locale === "id" ? "Tur Interaktif" : "Interactive Tour"}
          </button>
        </div>
      </div>

      {/* FIRST-TIME DISMISSIBLE WELCOME BANNER */}
      <WelcomeTourBanner onStartTour={() => setTourOpen(true)} />

      {/* =================================================================== */}
      {/* CLEAN 2-ROW CONTROL BAR (PROGRESSIVE DISCLOSURE FOR ADVANCED RULES) */}
      {/* =================================================================== */}
      <section className="surface-card space-y-3.5 rounded-xl p-3.5 sm:space-y-4 sm:p-4">
        {/* ROW 1: Mode Switcher + Quick Buff Profile */}
        <div
          data-tour="modes"
          className="space-y-3"
        >
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Segmented Mode Control (3 modes: single clean row on mobile & desktop) */}
          <div className="grid w-full grid-cols-3 gap-1 rounded-lg border border-[#242938] bg-[#0b0d12] p-1 sm:inline-flex sm:w-auto sm:gap-0">
            {(["single", "threshold", "autofill"] as OptimizerMode[]).map(
              (m) => {
                const mobileShort =
                  m === "single"
                    ? "Stat Max"
                    : m === "threshold"
                      ? locale === "id"
                        ? "Ambang Batas"
                        : "Threshold"
                      : "Auto-Fill";
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={cn(
                      "min-h-[38px] truncate rounded-md px-2 py-1.5 text-center text-[11px] font-semibold transition sm:min-h-0 sm:px-3 sm:text-xs",
                      mode === m
                        ? "bg-[#e5a93b] text-[#0b0d12]"
                        : "text-[#9ca3b8] hover:text-[#f4f6fa]"
                    )}
                  >
                    <span className="sm:hidden">{mobileShort}</span>
                    <span className="hidden sm:inline">{t(`modes.${m}`)}</span>
                  </button>
                );
              }
            )}
          </div>

          {/* Quick Buff Profile Segmented Switch + Advanced Toggle */}
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="grid w-full grid-cols-3 rounded-lg border border-[#242938] bg-[#0b0d12] p-1 text-xs sm:inline-flex sm:w-auto">
              {(
                [
                  ["gear", locale === "id" ? "Gear Saja" : "Gear Only"],
                  ["standard", locale === "id" ? "Standar" : "Standard"],
                  ["full", locale === "id" ? "Full Buffed" : "Full Buffed"],
                ] as [BuffPreset, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => applyBuffProfile(id)}
                  className={cn(
                    "min-h-[36px] truncate rounded-md px-2 py-1 text-[11px] font-medium transition sm:min-h-0 sm:px-2.5 sm:text-xs",
                    activeBuffProfile === id
                      ? "bg-[#242938] text-[#f4f6fa]"
                      : "text-[#7c849b] hover:text-[#f4f6fa]"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAdvancedOpen((prev) => !prev)}
              className={cn(
                "inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition sm:min-h-0 sm:w-auto",
                advancedOpen
                  ? "border-[#e5a93b] bg-[#e5a93b]/15 text-[#e5a93b]"
                  : "border-[#2a3042] bg-[#181c27] text-[#d1d5e2] hover:border-[#3b435c]"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {locale === "id" ? "Filter & Buff Lanjutan" : "Filters & Buffs"}
            </button>
          </div>
        </div>

        {/* MULTI-SELECT TARGET STAT PICKER (1 or more stats, equal priority, no percentages) */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#c5cbdc]">
                {t("targetStat")}
              </span>
              <span className="rounded bg-[#1f2433] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#e5a93b]">
                {selectedStats.length === 1
                  ? locale === "id"
                    ? "1 stat aktif"
                    : "1 stat active"
                  : locale === "id"
                    ? `${selectedStats.length} stat seimbang`
                    : `${selectedStats.length} stats balanced`}
              </span>
            </div>
            {selectedStats.length > 1 && (
              <button
                type="button"
                onClick={() => setSelectedStats([primaryStat])}
                className="inline-flex items-center gap-1 rounded-md border border-[#2a3042] bg-[#181c27] px-2 py-0.5 text-[11px] font-medium text-[#c5cbdc] transition hover:border-[#e5a93b] hover:text-[#e5a93b]"
              >
                <RotateCcw className="h-3 w-3" />
                {locale === "id" ? "Reset ke 1 Stat" : "Single Stat"}
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center">
            {ALL_CORE_STATS.map((stat) => {
              const meta = STAT_META[stat];
              const active = selectedStats.includes(stat);
              return (
                <button
                  key={stat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTargetStat(stat)}
                  className={cn(
                    "inline-flex min-h-[38px] min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-semibold leading-tight transition sm:min-h-0 sm:justify-start sm:gap-2 sm:px-3 sm:text-xs",
                    active
                      ? "border-[#e5a93b] bg-[#211d15] text-[#f4f6fa]"
                      : "border-[#242938] bg-[#181c27] text-[#9ca3b8] hover:border-[#343b52] hover:text-[#f4f6fa]"
                  )}
                >
                  <span
                    className={cn(
                      "h-2 w-2 shrink-0 rounded-full",
                      meta.dotColor
                    )}
                  />
                  <span className="truncate sm:hidden">{meta.mobileLabel}</span>
                  <span className="hidden truncate sm:inline">
                    {meta.label[locale]}
                  </span>
                  {active && (
                    <Check className="h-3 w-3 shrink-0 text-[#e5a93b]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* THRESHOLD MODE CONSTRAINTS */}
        {mode === "threshold" && (
          <div className="space-y-2.5 rounded-lg border border-[#242938] bg-[#0f121a] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#d1d5e2]">
                {t("thresholdsTitle")}
              </span>
              <button
                type="button"
                onClick={() =>
                  setThresholds((prev) => [
                    ...prev,
                    { stat: "capacity", minValue: 1000 },
                  ])
                }
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-md border border-[#2a3042] bg-[#181c27] px-2.5 py-1 text-xs font-medium text-[#f4f6fa] hover:border-[#e5a93b] sm:min-h-0"
              >
                <Plus className="h-3.5 w-3.5" />
                {t("addThreshold")}
              </button>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {thresholds.map((th, idx) => (
                <div
                  key={idx}
                  className="flex w-full items-center gap-2 rounded-lg border border-[#2a3042] bg-[#181c27] px-2.5 py-2 text-xs sm:w-auto sm:py-1.5"
                >
                  <select
                    value={th.stat}
                    onChange={(e) => {
                      const next = [...thresholds];
                      next[idx] = {
                        ...th,
                        stat: e.target.value as StatThreshold["stat"],
                      };
                      setThresholds(next);
                    }}
                    className="min-w-0 flex-1 rounded bg-[#12151e] px-2 py-1.5 text-xs font-medium text-[#f4f6fa] sm:flex-none sm:py-1"
                  >
                    {ALL_CORE_STATS.map((s) => (
                      <option key={s} value={s}>
                        {STAT_META[s].label[locale]}
                      </option>
                    ))}
                    <option value="toughness">Toughness</option>
                    <option value="inventory_size">Inventory Size</option>
                  </select>
                  <span className="shrink-0 font-mono text-[#8b93a8]">≥</span>
                  <input
                    type="number"
                    min={0}
                    value={th.minValue}
                    onChange={(e) => {
                      const next = [...thresholds];
                      next[idx] = {
                        ...th,
                        minValue: Math.max(0, Number(e.target.value)),
                      };
                      setThresholds(next);
                    }}
                    className="w-24 shrink-0 rounded border border-[#2a3042] bg-[#12151e] px-2 py-1.5 font-mono text-xs text-[#e5a93b] sm:py-1"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setThresholds((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded text-[#6c748a] hover:text-rose-400 sm:min-h-0 sm:min-w-0"
                    aria-label="Remove threshold"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AUTO-FILL HINT */}
        {mode === "autofill" && (
          <div className="flex items-start gap-2 rounded-lg border border-[#2a3042] bg-[#181c27] px-3 py-2.5 text-xs text-[#c5cbdc] sm:items-center sm:py-2">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e5a93b] sm:mt-0" />
            <span>
              {locale === "id"
                ? `${pinnedCount} slot terkunci. Klik tombol "Pin" pada item mana pun di Visual Loadout di bawah — optimizer akan melengkapi slot lainnya secara otomatis.`
                : `${pinnedCount} slots pinned. Click "Pin" on any item in the loadout below — the solver fills all remaining slots automatically.`}
            </span>
          </div>
        )}

        {/* ROW 2: UNLOCKED PROGRESSION AREAS SELECTOR */}
        </div>

        <AreaProgressionSelector
          unlockedAreas={unlockedAreas}
          enforceAreaSystems={enforceAreaSystems}
          includeLimited={includeLimited}
          qualityTier={qualityTier}
          includeMutations={includeMutations}
          dataset={dataset}
          onChangeUnlockedAreas={persistUnlockedAreas}
          onChangeEnforceAreaSystems={setEnforceAreaSystems}
          onToggleIncludeLimited={setIncludeLimited}
        />

        {/* ROW 3: ESSENTIAL COMPACT RULES STRIP */}
        <div
          data-tour="rules"
          className="flex flex-col gap-2.5 border-t border-[#1e2330] pt-3 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2.5"
        >
          {/* Rings & Quality */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:contents">
            <div className="flex items-center gap-2">
              <span className="text-[#8b93a8]">{t("ringSlots")}</span>
              <div className="inline-flex rounded-md border border-[#242938] bg-[#0b0d12] p-0.5 font-mono">
                {[4, 6, 7, 8].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRingSlots(n)}
                    className={cn(
                      "min-h-[30px] min-w-[28px] rounded px-2 py-0.5 text-xs font-bold transition sm:min-h-0 sm:min-w-0",
                      ringSlots === n
                        ? "bg-[#242938] text-[#e5a93b]"
                        : "text-[#7c849b] hover:text-[#f4f6fa]"
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[#8b93a8]">Quality</span>
              <div className="inline-flex rounded-md border border-[#242938] bg-[#0b0d12] p-0.5 font-mono">
                {(
                  [
                    ["min", "1★"],
                    ["avg", "Avg"],
                    ["max5", "5★"],
                    ["max6", "6★"],
                  ] as [QualityTier, string][]
                ).map(([q, lbl]) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQualityTier(q)}
                    className={cn(
                      "min-h-[30px] rounded px-2 py-0.5 text-xs font-bold transition sm:min-h-0",
                      qualityTier === q
                        ? "bg-[#242938] text-[#e5a93b]"
                        : "text-[#7c849b] hover:text-[#f4f6fa]"
                    )}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Touch-friendly pill toggles on mobile, compact inline checkboxes on sm+ */}
          <div className="grid grid-cols-2 gap-2 sm:contents">
            <label
              className={cn(
                "flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 transition sm:min-h-0 sm:gap-1.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0",
                allowDuplicateRings
                  ? "border-[#e5a93b]/40 bg-[#211d15] text-[#f4f6fa] sm:text-[#c5cbdc]"
                  : "border-[#242938] bg-[#181c27] text-[#8b93a8] sm:text-[#c5cbdc]"
              )}
            >
              <input
                type="checkbox"
                checked={allowDuplicateRings}
                onChange={(e) => setAllowDuplicateRings(e.target.checked)}
                className="accent-[#e5a93b]"
              />
              <span className="truncate">
                {locale === "id" ? "Duplikat Ring" : "Dup. Rings"}
              </span>
            </label>

            <label
              className={cn(
                "flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 transition sm:min-h-0 sm:gap-1.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0",
                includeMutations
                  ? "border-[#e5a93b]/40 bg-[#211d15] text-[#f4f6fa] sm:text-[#c5cbdc]"
                  : "border-[#242938] bg-[#181c27] text-[#8b93a8] sm:text-[#c5cbdc]"
              )}
            >
              <input
                type="checkbox"
                checked={includeMutations}
                onChange={(e) => setIncludeMutations(e.target.checked)}
                className="accent-[#e5a93b]"
              />
              <span className="truncate">Mutations</span>
            </label>

            <label
              className={cn(
                "flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 transition sm:min-h-0 sm:gap-1.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0",
                includeLimited
                  ? "border-[#e5a93b]/40 bg-[#211d15] text-[#f4f6fa] sm:text-[#c5cbdc]"
                  : "border-[#242938] bg-[#181c27] text-[#8b93a8] sm:text-[#c5cbdc]"
              )}
            >
              <input
                type="checkbox"
                checked={includeLimited}
                onChange={(e) => setIncludeLimited(e.target.checked)}
                className="accent-[#e5a93b]"
              />
              <span className="truncate">Limited Items</span>
            </label>

            <button
              type="button"
              onClick={() => setInventoryModalOpen(true)}
              className={cn(
                "inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition sm:ml-auto sm:min-h-0 sm:rounded-md sm:py-1",
                ownedOnlyMode
                  ? "border-emerald-500/40 bg-[#14231d] text-emerald-300"
                  : "border-[#2a3042] bg-[#181c27] text-[#c5cbdc] hover:border-[#3b435c]"
              )}
            >
              <PackageCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {locale === "id" ? "Inventaris" : "Inventory"} (
                {ownedItemIds.length})
              </span>
            </button>
          </div>
        </div>

        {/* PROGRESSIVE DISCLOSURE: ADVANCED FILTERS, LAYERS & BUFFS DRAWER */}
        {advancedOpen && (
          <div className="space-y-4 rounded-xl border border-[#242938] bg-[#0e1118] p-3.5 text-xs sm:p-4">
            {/* Constraints Row */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="space-y-1">
                <span className="text-[#8b93a8]">{t("maxBudget")}</span>
                <select
                  value={maxBudgetCash === null ? "null" : String(maxBudgetCash)}
                  onChange={(e) =>
                    setMaxBudgetCash(
                      e.target.value === "null" ? null : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-[#2a3042] bg-[#181c27] px-2.5 py-2 font-mono text-xs text-[#f4f6fa] sm:py-1.5"
                >
                  {BUDGET_OPTIONS.map((opt) => (
                    <option
                      key={opt.label}
                      value={opt.value === null ? "null" : String(opt.value)}
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#8b93a8]">{t("minToughness")}</span>
                  <span className="font-mono font-bold text-[#f4f6fa]">
                    T{minToughness}+
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={11}
                  value={minToughness}
                  onChange={(e) => setMinToughness(Number(e.target.value))}
                  className="mt-2.5 w-full accent-[#e5a93b] sm:mt-2"
                />
              </label>

              <label className="space-y-1">
                <span className="text-[#8b93a8]">{t("museumTierLabel")}</span>
                <select
                  value={buffs.museumTier}
                  onChange={(e) =>
                    setBuffs((prev) => ({
                      ...prev,
                      museumTier: e.target.value as BuffConfig["museumTier"],
                    }))
                  }
                  className="w-full rounded-lg border border-[#2a3042] bg-[#181c27] px-2.5 py-2 text-xs text-[#f4f6fa] sm:py-1.5"
                >
                  <option value="free">{t("museumTiers.free")}</option>
                  <option value="freeAndCash">
                    {t("museumTiers.freeAndCash")}
                  </option>
                  <option value="full">{t("museumTiers.full")}</option>
                </select>
              </label>

              <div className="flex items-end">
                <label className="flex min-h-[38px] w-full cursor-pointer items-center gap-2 rounded-lg border border-[#2a3042] bg-[#181c27] px-3 py-1.5 text-[#d1d5e2] sm:min-h-0">
                  <input
                    type="checkbox"
                    checked={ownedOnlyMode}
                    onChange={(e) => setOwnedOnlyMode(e.target.checked)}
                    className="accent-emerald-400"
                  />
                  {t("ownedOnly")}
                </label>
              </div>
            </div>

            {/* Individual System Layers */}
            <div className="flex flex-wrap gap-2 border-t border-[#1e2330] pt-3">
              {(
                [
                  ["includeMuseum", t("layerMuseum")],
                  ["includeRunes", t("layerRunes")],
                  ["includeTrinket", t("layerTrinket")],
                  ["includePermanentBuffs", t("layerPermanent")],
                  ["includeTemporaryBuffs", t("layerTemporary")],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    setBuffs((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                  className={cn(
                    "min-h-[34px] rounded-md border px-2.5 py-1 font-medium transition sm:min-h-0",
                    buffs[key]
                      ? "border-[#e5a93b]/50 bg-[#211d15] text-[#f4f6fa]"
                      : "border-[#242938] bg-[#12151e] text-[#6c748a] hover:text-[#c5cbdc]"
                  )}
                >
                  {buffs[key] ? "✓ " : ""}
                  {label}
                </button>
              ))}
            </div>

            {/* Fine-Tune Grid: Conditions, Totems/Events, Potions */}
            <div className="grid gap-4 border-t border-[#1e2330] pt-3 md:grid-cols-3">
              <div className="space-y-2">
                <p className="font-semibold text-[#f4f6fa]">
                  Runes, Mastery & Conditions
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="text-[11px] text-[#8b93a8]">
                      Rune Slots
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={5}
                      value={buffs.runeSlots}
                      onChange={(e) =>
                        setBuffs((p) => ({
                          ...p,
                          runeSlots: Math.min(
                            5,
                            Math.max(0, Number(e.target.value))
                          ),
                        }))
                      }
                      className="w-full rounded border border-[#2a3042] bg-[#181c27] px-2 py-1 font-mono text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[#8b93a8]">
                      Mastery Luck
                    </span>
                    <select
                      value={buffs.locationMasteryPct}
                      onChange={(e) =>
                        setBuffs((p) => ({
                          ...p,
                          locationMasteryPct: Number(e.target.value),
                        }))
                      }
                      className="w-full rounded border border-[#2a3042] bg-[#181c27] px-2 py-1 font-mono text-white"
                    >
                      <option value={0}>0%</option>
                      <option value={15}>+15%</option>
                      <option value={20}>+20%</option>
                      <option value={25}>+25%</option>
                    </select>
                  </label>
                </div>
                <label className="block space-y-1">
                  <span className="text-[11px] text-[#8b93a8]">Weekly MVP</span>
                  <select
                    value={buffs.mvpId ?? ""}
                    onChange={(e) =>
                      setBuffs((p) => ({ ...p, mvpId: e.target.value || null }))
                    }
                    className="w-full rounded border border-[#2a3042] bg-[#181c27] px-2 py-1 text-white"
                  >
                    <option value="">None</option>
                    {dataset.permanentBuffs
                      .filter((b) => b.isMvp)
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                  </select>
                </label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(
                    [
                      ["isNightTime", "Nighttime"],
                      ["isSunlight", "Sunlight"],
                      ["isAlone", "Alone"],
                      ["allowPurityRune", "Allow Purity (+1x, 0 Mods)"],
                    ] as const
                  ).map(([k, lbl]) => (
                    <label
                      key={k}
                      className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[#c5cbdc]"
                    >
                      <input
                        type="checkbox"
                        checked={buffs[k]}
                        onChange={(e) =>
                          setBuffs((p) => ({ ...p, [k]: e.target.checked }))
                        }
                        className="accent-[#e5a93b]"
                      />
                      {lbl}
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-[#f4f6fa]">
                  Totems, Friends & Events
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {dataset.totems.map((tot) => {
                    const active = buffs.totemIds.includes(tot.id);
                    return (
                      <button
                        key={tot.id}
                        type="button"
                        onClick={() =>
                          setBuffs((p) => ({
                            ...p,
                            includeTemporaryBuffs: true,
                            totemIds: active
                              ? p.totemIds.filter((x) => x !== tot.id)
                              : [...p.totemIds, tot.id],
                          }))
                        }
                        className={cn(
                          "rounded-md border px-2 py-1 text-[11px] font-medium",
                          active
                            ? "border-[#e5a93b] bg-[#211d15] text-[#e5a93b]"
                            : "border-[#2a3042] bg-[#181c27] text-[#9ca3b8]"
                        )}
                      >
                        {tot.name}
                      </button>
                    );
                  })}
                </div>
                <label className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-[#8b93a8]">
                    Friends Online (+0.1x ea)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={buffs.friendsOnline}
                    onChange={(e) =>
                      setBuffs((p) => ({
                        ...p,
                        includeTemporaryBuffs: true,
                        friendsOnline: Math.min(
                          5,
                          Math.max(0, Number(e.target.value))
                        ),
                      }))
                    }
                    className="w-16 rounded border border-[#2a3042] bg-[#181c27] px-2 py-1 font-mono text-white"
                  />
                </label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(
                    [
                      ["meteorShowerActive", "Meteor (×2)"],
                      ["weatherEventActive", "Weather (×1.5)"],
                      ["xpCookieActive", "XP Cookie"],
                      ["solarMagnifierActive", "Solar Mag"],
                      ["volcanicEruptionActive", "Eruption"],
                      ["modifierSurgeActive", "Mod Surge"],
                    ] as const
                  ).map(([k, lbl]) => (
                    <label
                      key={k}
                      className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[#c5cbdc]"
                    >
                      <input
                        type="checkbox"
                        checked={buffs[k]}
                        onChange={(e) =>
                          setBuffs((p) => ({
                            ...p,
                            includeTemporaryBuffs: true,
                            [k]: e.target.checked,
                          }))
                        }
                        className="accent-[#e5a93b]"
                      />
                      {lbl}
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-[#f4f6fa]">
                  Active Potions ({buffs.potionIds.length})
                </p>
                <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto pr-1">
                  {dataset.potions.map((pot) => {
                    const active = buffs.potionIds.includes(pot.id);
                    return (
                      <button
                        key={pot.id}
                        type="button"
                        onClick={() =>
                          setBuffs((p) => ({
                            ...p,
                            includeTemporaryBuffs: true,
                            potionIds: active
                              ? p.potionIds.filter((x) => x !== pot.id)
                              : [...p.potionIds, pot.id],
                          }))
                        }
                        className={cn(
                          "rounded-md border px-2 py-1 text-[11px] font-medium transition",
                          active
                            ? "border-emerald-500/50 bg-[#14231d] text-emerald-300"
                            : "border-[#242938] bg-[#181c27] text-[#9ca3b8] hover:text-white"
                        )}
                        title={pot.effectText}
                      >
                        {pot.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* =================================================================== */}
      {/* TOP 5 RECOMMENDED COMBINATIONS — HORIZONTAL SWIPE ON MOBILE         */}
      {/* =================================================================== */}
      <section data-tour="top5" className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#9ca3b8] sm:text-sm">
            {t("top5Title")}
          </h2>
          <span className="font-mono text-[11px] text-[#6c748a] sm:hidden">
            {locale === "id" ? "Geser →" : "Swipe →"}
          </span>
        </div>

        <div className="no-scrollbar -mx-3.5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3.5 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
          {top5Builds.map((build, idx) => {
            const selected = idx === selectedRankIdx && !manualLoadout;
            const panName =
              dataset.pans.find((p) => p.id === build.loadout.panId)?.name ??
              build.loadout.panId;
            const encName =
              dataset.panEnchants.find(
                (e) => e.id === build.loadout.panEnchantId
              )?.name ?? "None";
            const focusStat = selectedStats[0] ?? primaryStat;
            const extraTargetStats = selectedStats.slice(1);
            const meta = STAT_META[focusStat];

            return (
              <button
                key={`${build.label}-${idx}`}
                type="button"
                onClick={() => {
                  setSelectedRankIdx(idx);
                  setManualLoadout(null);
                }}
                className={cn(
                  "flex min-w-[232px] shrink-0 snap-start flex-col justify-between rounded-xl border p-3.5 text-left transition sm:min-w-0 sm:p-4",
                  selected
                    ? "border-[#e5a93b] bg-[#191d29]"
                    : "border-[#242938] bg-[#12151e] hover:border-[#343b52] hover:bg-[#161a26]"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                        idx === 0
                          ? "bg-[#e5a93b] text-[#0b0d12]"
                          : "bg-[#1f2433] text-[#c5cbdc]"
                      )}
                    >
                      {build.label}
                    </span>
                    {build.meetsAllThresholds ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-rose-400" />
                    )}
                  </div>

                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[#8b93a8] sm:mt-3">
                    <span
                      className={cn("h-1.5 w-1.5 rounded-full", meta.dotColor)}
                    />
                    {meta.label[locale]}
                  </div>
                  <p
                    className={cn(
                      "mt-0.5 font-mono font-bold tracking-tight text-[#f4f6fa] tabular-nums",
                      extraTargetStats.length > 0 ? "text-xl" : "text-2xl"
                    )}
                  >
                    {formatStatNumber(focusStat, build.stats[focusStat].total)}
                  </p>

                  {extraTargetStats.length > 0 && (
                    <div className="mt-1.5 space-y-1 border-t border-[#242938]/70 pt-1.5">
                      {extraTargetStats.slice(0, 3).map((stKey) => {
                        const sMeta = STAT_META[stKey];
                        return (
                          <div
                            key={stKey}
                            className="flex items-center justify-between gap-2 text-[11px]"
                          >
                            <span className="inline-flex min-w-0 items-center gap-1.5 text-[#8b93a8]">
                              <span
                                className={cn(
                                  "h-1.5 w-1.5 shrink-0 rounded-full",
                                  sMeta.dotColor
                                )}
                              />
                              <span className="truncate">
                                {sMeta.mobileLabel}
                              </span>
                            </span>
                            <span className="shrink-0 font-mono font-semibold text-[#e5a93b] tabular-nums">
                              {formatStatNumber(stKey, build.stats[stKey].total)}
                            </span>
                          </div>
                        );
                      })}
                      {extraTargetStats.length > 3 && (
                        <p className="font-mono text-[10px] text-[#7c849b]">
                          +{extraTargetStats.length - 3}{" "}
                          {locale === "id" ? "stat lainnya" : "more stats"}
                        </p>
                      )}
                    </div>
                  )}

                  <p className="mt-2 truncate text-xs font-medium text-[#d1d5e2]">
                    {panName}{" "}
                    <span className="text-[#8b93a8]">· {encName}</span>
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#242938] pt-2 font-mono text-[11px] text-[#7c849b] tabular-nums">
                  <span>{formatCash(build.derived.estimatedCashCost)}</span>
                  <span>{build.derived.digsPerPan} digs</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* MOBILE LIVE STAT SUMMARY STRIP (< lg ONLY — ZERO SCROLL TO SEE STATS)*/}
      {/* =================================================================== */}
      {(() => {
        const focusStat = selectedStats[0] ?? primaryStat;
        const focusMeta = STAT_META[focusStat];
        const focusLine = activeBuild.stats[focusStat];
        const isMultiSelected = selectedStats.length > 1;
        const isViewingStats = workspaceTab === "stats";

        return (
          <div
            data-tour="stats-mobile"
            className="surface-card flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 lg:hidden"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-[#8b93a8]">
                <span
                  className={cn(
                    "h-2 w-2 shrink-0 rounded-full",
                    focusMeta.dotColor
                  )}
                />
                <span className="truncate font-medium">
                  {isMultiSelected
                    ? `${activeBuild.label} · ${selectedStats.length} ${locale === "id" ? "Target Stat" : "Target Stats"}`
                    : `${activeBuild.label} · ${focusMeta.label[locale]}`}
                </span>
              </div>
              {isMultiSelected ? (
                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-xs tabular-nums">
                  {selectedStats.slice(0, 3).map((stKey) => {
                    const sMeta = STAT_META[stKey];
                    return (
                      <span
                        key={stKey}
                        className="inline-flex items-center gap-1"
                      >
                        <span className="text-[10px] text-[#8b93a8]">
                          {sMeta.mobileLabel}
                        </span>
                        <span className="font-bold text-[#e5a93b]">
                          {formatStatNumber(stKey, activeBuild.stats[stKey].total)}
                        </span>
                      </span>
                    );
                  })}
                  {selectedStats.length > 3 && (
                    <span className="text-[10px] text-[#7c849b]">
                      +{selectedStats.length - 3}
                    </span>
                  )}
                </div>
              ) : (
                <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 font-mono tabular-nums">
                  <span className="text-lg font-bold text-[#e5a93b]">
                    {formatStatNumber(focusStat, focusLine.total)}
                  </span>
                  <span className="text-xs text-[#7c849b]">
                    ({formatStatNumber(focusStat, focusLine.base)})
                  </span>
                </div>
              )}
              <p className="mt-0.5 font-mono text-[11px] text-[#7c849b] tabular-nums">
                {activeBuild.derived.digsPerPan} digs · ×
                {activeBuild.derived.sellMultiplier} sell ·{" "}
                {formatCash(activeBuild.derived.estimatedCashCost)}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setWorkspaceTab(isViewingStats ? "equipment" : "stats")
                }
                className={cn(
                  "inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition",
                  isViewingStats
                    ? "border-[#e5a93b] bg-[#211d15] text-[#e5a93b]"
                    : "border-[#2a3042] bg-[#181c27] text-[#f4f6fa]"
                )}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                {isViewingStats
                  ? locale === "id"
                    ? "Alat"
                    : "Gear"
                  : "Stats"}
              </button>
              <button
                type="button"
                onClick={copyDiscordSummary}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#e5a93b] px-2.5 py-1.5 text-xs font-bold text-[#0b0d12] transition active:bg-[#f0ba52]"
                aria-label="Copy Discord summary"
              >
                {copiedFlag === "discord" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span className="hidden min-[380px]:inline">
                  {copiedFlag === "discord" ? t("copied") : "Discord"}
                </span>
              </button>
            </div>
          </div>
        );
      })()}

      {/* =================================================================== */}
      {/* MAIN HYBRID WORKSPACE: TABBED LOADOUT (7) + STICKY STATS PANEL (5)  */}
      {/* =================================================================== */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* LEFT COLUMN: UNIFIED TABBED WORKSPACE */}
        <div
          data-tour="loadout"
          className="surface-card min-w-0 rounded-xl lg:col-span-7"
        >
          {/* Clean Horizontally-Scrollable Workspace Sub-Tabs */}
          <div className="no-scrollbar flex flex-nowrap items-center gap-1 overflow-x-auto border-b border-[#242938] px-2.5 pt-2 sm:px-3 sm:pt-3">
            {(
              [
                [
                  "equipment",
                  locale === "id" ? "Alat & Perhiasan" : "Equipment",
                  Pickaxe,
                  null,
                  false,
                ],
                ["stats", "Stats", BarChart3, 9, true],
                [
                  "museum",
                  "Museum",
                  Building2,
                  buffs.includeMuseum ? activeBuild.loadout.museumSlots.length : 0,
                  false,
                ],
                [
                  "compare",
                  t("compareTab"),
                  GitCompareArrows,
                  compareA && compareB ? 2 : null,
                  false,
                ],
                [
                  "presets",
                  t("presetsTab"),
                  Bookmark,
                  presets.length > 0 ? presets.length : null,
                  false,
                ],
              ] as const
            ).map(([id, label, Icon, badge, mobileOnly]) => (
              <button
                key={id}
                type="button"
                onClick={() => setWorkspaceTab(id)}
                className={cn(
                  "inline-flex min-h-[42px] shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition sm:min-h-0 sm:py-2.5 sm:text-sm",
                  mobileOnly && "lg:hidden",
                  workspaceTab === id
                    ? "border-[#e5a93b] text-[#f4f6fa]"
                    : "border-transparent text-[#8b93a8] hover:text-[#f4f6fa]"
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {label}
                {badge !== null && (
                  <span className="rounded bg-[#1f2433] px-1.5 py-0.5 font-mono text-[10px] text-[#c5cbdc]">
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Active Sub-Tab Body */}
          <div className="p-3.5 sm:p-5">
            {workspaceTab === "equipment" && (
              <EquipmentLoadoutView
                loadout={activeBuild.loadout}
                pinned={pinned}
                dataset={dataset}
                includeRunes={buffs.includeRunes}
                includeTrinket={buffs.includeTrinket}
                onTogglePin={handleTogglePin}
                onUpdateLoadout={handleUpdateLoadout}
              />
            )}

            {workspaceTab === "stats" && (
              <>
                <div className="lg:hidden">
                  <StatBreakdownPanel
                    stats={activeBuild.stats}
                    derived={activeBuild.derived}
                    highlightedStats={highlightedStats}
                    buildLabel={activeBuild.label}
                    copiedFlag={copiedFlag}
                    onSetCompareA={handleSetCompareA}
                    onSetCompareB={handleSetCompareB}
                    onOpenPresets={handleOpenPresets}
                    onCopyShareLink={copyShareLink}
                    onCopyDiscord={copyDiscordSummary}
                  />
                </div>
                <div className="hidden lg:block">
                  <EquipmentLoadoutView
                    loadout={activeBuild.loadout}
                    pinned={pinned}
                    dataset={dataset}
                    includeRunes={buffs.includeRunes}
                    includeTrinket={buffs.includeTrinket}
                    onTogglePin={handleTogglePin}
                    onUpdateLoadout={handleUpdateLoadout}
                  />
                </div>
              </>
            )}

            {workspaceTab === "museum" && (
              <MuseumLoadoutView
                loadout={activeBuild.loadout}
                dataset={dataset}
                includeMuseum={buffs.includeMuseum}
                onUpdateLoadout={handleUpdateLoadout}
              />
            )}

            {workspaceTab === "compare" && (
              <BuildComparePanel
                buildA={compareA}
                buildB={compareB}
                dataset={dataset}
              />
            )}

            {workspaceTab === "presets" && (
              <SavedPresetsPanel
                presets={presets}
                onLoadPreset={loadPreset}
                onDeletePreset={deletePreset}
                onSaveCurrent={savePreset}
              />
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: STICKY SETTINGS -> STATS PANEL (DESKTOP lg+ ONLY) */}
        <div
          data-tour="stats-desktop"
          className="hidden lg:sticky lg:top-20 lg:col-span-5 lg:block lg:self-start"
        >
          <StatBreakdownPanel
            stats={activeBuild.stats}
            derived={activeBuild.derived}
            highlightedStats={highlightedStats}
            buildLabel={activeBuild.label}
            copiedFlag={copiedFlag}
            onSetCompareA={handleSetCompareA}
            onSetCompareB={handleSetCompareB}
            onOpenPresets={handleOpenPresets}
            onCopyShareLink={copyShareLink}
            onCopyDiscord={copyDiscordSummary}
          />
        </div>
      </section>

      <OwnedInventoryModal
        open={inventoryModalOpen}
        onClose={() => setInventoryModalOpen(false)}
        dataset={dataset}
        ownedIds={ownedItemIds}
        onChangeOwned={persistOwned}
      />

      <OptimizerSpotlightTour
        open={tourOpen}
        onClose={() => setTourOpen(false)}
      />
    </div>
  );
}
