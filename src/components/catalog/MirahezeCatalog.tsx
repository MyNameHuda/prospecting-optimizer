"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { BookOpen, ExternalLink, MapPin, Search, Sliders } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { RarityBadge } from "@/components/ui/Badges";
import type {
  Locale,
  MirahezeDataset,
  ProgressionAreaId,
  RarityTier,
} from "@/types/optimizer";
import { ALL_PROGRESSION_AREAS, AREA_META_BY_ID } from "@/lib/areas";
import { cn, formatCash } from "@/lib/utils";
import {
  CategoryObtainmentBanner,
  ItemObtainmentModal,
  type CatalogGuideItem,
  type CatalogGuideTab,
} from "./CatalogObtainmentGuide";

type CatalogTab = CatalogGuideTab;

export function MirahezeCatalog({ dataset }: { dataset: MirahezeDataset }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("catalog");

  const [tab, setTab] = useState<CatalogTab>("equipment");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [slotFilter, setSlotFilter] = useState<
    "all" | "ring" | "necklace" | "charm"
  >("all");
  const [rarityFilter, setRarityFilter] = useState<RarityTier | "all">("all");
  const [areaFilter, setAreaFilter] = useState<ProgressionAreaId | "all">("all");
  const [hideLimited, setHideLimited] = useState(false);
  const [selectedGuideItem, setSelectedGuideItem] =
    useState<CatalogGuideItem | null>(null);

  const isId = locale === "id";
  const howToGetLabel = isId ? "Cara Dapat" : "How to Get";
  const q = deferredQuery.trim().toLowerCase();

  // Pre-compute lowercase search blobs once per dataset load!
  const searchIndex = useMemo(
    () => ({
      equipment: new Map(
        dataset.equipment.map((e) => [
          e.id,
          `${e.name} ${e.recipeText} ${e.blueprintGuide ?? ""} ${Object.keys(e.stats).join(" ")}`.toLowerCase(),
        ])
      ),
      museumOres: new Map(
        dataset.museumOres.map((o) => [
          o.id,
          `${o.name} ${(o.locations ?? []).join(" ")} ${Object.keys(o.boosts).join(" ")}`.toLowerCase(),
        ])
      ),
    }),
    [dataset]
  );

  const tabs: { id: CatalogTab; label: string; count: number }[] = [
    { id: "equipment", label: "Equipment", count: dataset.equipment.length },
    { id: "pans", label: "Pans", count: dataset.pans.length },
    { id: "shovels", label: "Shovels", count: dataset.shovels.length },
    { id: "panEnchants", label: "Pan Enchants", count: dataset.panEnchants.length },
    { id: "shovelEnchants", label: "Shovel Enchants", count: dataset.shovelEnchants.length },
    { id: "mutations", label: "Mutations", count: dataset.equipmentMutations.length },
    { id: "museumOres", label: "Museum Ores", count: dataset.museumOres.length },
    { id: "museumMods", label: "Museum Modifiers", count: dataset.museumModifiers.length },
    { id: "runesTrinkets", label: "Runes & Trinkets", count: dataset.runes.length + dataset.trinkets.length },
    {
      id: "potionsBuffs",
      label: "Potions & Buffs",
      count:
        dataset.potions.length +
        dataset.totems.length +
        dataset.permanentBuffs.length,
    },
  ];

  const filteredEquipment = useMemo(
    () =>
      dataset.equipment.filter((e) => {
        if (hideLimited && e.isLimited) return false;
        if (slotFilter !== "all" && e.slot !== slotFilter) return false;
        if (rarityFilter !== "all" && e.rarity !== rarityFilter) return false;
        if (areaFilter !== "all" && e.minAreaId !== areaFilter) return false;
        if (!q) return true;
        return (searchIndex.equipment.get(e.id) ?? "").includes(q);
      }),
    [
      dataset.equipment,
      searchIndex.equipment,
      hideLimited,
      slotFilter,
      rarityFilter,
      areaFilter,
      q,
    ]
  );

  const filteredPans = useMemo(
    () =>
      dataset.pans.filter(
        (p) =>
          (!hideLimited || !p.isLimited) &&
          (areaFilter === "all" || (p.areaIds ?? []).includes(areaFilter)) &&
          (!q ||
            p.name.toLowerCase().includes(q) ||
            p.passiveText.toLowerCase().includes(q) ||
            p.location.toLowerCase().includes(q))
      ),
    [dataset.pans, hideLimited, areaFilter, q]
  );

  const filteredShovels = useMemo(
    () =>
      dataset.shovels.filter(
        (s) =>
          (!hideLimited || !s.isLimited) &&
          (areaFilter === "all" || (s.areaIds ?? []).includes(areaFilter)) &&
          (!q ||
            s.name.toLowerCase().includes(q) ||
            s.passiveText.toLowerCase().includes(q) ||
            s.location.toLowerCase().includes(q))
      ),
    [dataset.shovels, hideLimited, areaFilter, q]
  );

  const filteredMuseumOres = useMemo(
    () =>
      dataset.museumOres.filter((o) => {
        if (hideLimited && o.isLimited) return false;
        if (rarityFilter !== "all" && o.rarity !== rarityFilter) return false;
        if (areaFilter !== "all" && !(o.areaIds ?? []).includes(areaFilter)) {
          return false;
        }
        if (!q) return true;
        return (searchIndex.museumOres.get(o.id) ?? "").includes(q);
      }),
    [
      dataset.museumOres,
      searchIndex.museumOres,
      hideLimited,
      rarityFilter,
      areaFilter,
      q,
    ]
  );

  return (
    <div className="space-y-5">
      {/* Clean Flat Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-xl font-bold text-[#f4f6fa] sm:text-2xl">
            {t("title")}
          </h1>
          <p className="mt-1 text-xs text-[#8b93a8] sm:text-sm">
            {t("subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0 sm:gap-3">
          <span className="font-mono text-xs text-[#6c748a]">
            {t("syncedAt")}:{" "}
            {new Date(dataset.syncedAt).toLocaleDateString(
              locale === "id" ? "id-ID" : "en-US"
            )}
          </span>
          <a
            href={dataset.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#2a3042] bg-[#181c27] px-3 py-1.5 text-xs font-semibold text-[#f4f6fa] transition hover:border-[#e5a93b] sm:min-h-0"
          >
            Miraheze
            <ExternalLink className="h-3.5 w-3.5 text-[#8b93a8]" />
          </a>
        </div>
      </div>

      {/* Horizontal Clean Tab Strip (Edge-to-edge swipe on mobile) */}
      <div className="no-scrollbar -mx-3.5 flex snap-x gap-1 overflow-x-auto border-b border-[#242938] px-3.5 pb-px sm:mx-0 sm:px-0">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "inline-flex min-h-[42px] shrink-0 snap-start items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition sm:min-h-0",
              tab === item.id
                ? "border-[#e5a93b] text-[#f4f6fa]"
                : "border-transparent text-[#8b93a8] hover:text-[#f4f6fa]"
            )}
          >
            {item.label}
            <span className="rounded bg-[#181c27] px-1.5 py-0.5 font-mono text-[10px] text-[#9ca3b8]">
              {item.count}
            </span>
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
        <div className="relative w-full sm:min-w-[220px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6c748a]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="min-h-[40px] w-full rounded-lg border border-[#242938] bg-[#12151e] py-2 pl-9 pr-3 text-xs text-[#f4f6fa] placeholder-[#6c748a] outline-none focus:border-[#e5a93b] sm:min-h-0"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:contents">
          {tab === "equipment" && (
            <select
              value={slotFilter}
              onChange={(e) =>
                setSlotFilter(
                  e.target.value as "all" | "ring" | "necklace" | "charm"
                )
              }
              className="min-h-[40px] w-full rounded-lg border border-[#242938] bg-[#12151e] px-3 py-2 text-xs text-[#d1d5e2] sm:min-h-0 sm:w-auto"
            >
              <option value="all">All Slots</option>
              <option value="ring">Rings</option>
              <option value="necklace">Necklaces</option>
              <option value="charm">Charms</option>
            </select>
          )}

          {(tab === "equipment" || tab === "museumOres") && (
            <select
              value={rarityFilter}
              onChange={(e) =>
                setRarityFilter(e.target.value as RarityTier | "all")
              }
              className="min-h-[40px] w-full rounded-lg border border-[#242938] bg-[#12151e] px-3 py-2 text-xs text-[#d1d5e2] sm:min-h-0 sm:w-auto"
            >
              <option value="all">All Rarities</option>
              {[
                "common",
                "uncommon",
                "rare",
                "epic",
                "legendary",
                "mythic",
                "exotic",
              ].map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          )}

          {(tab === "equipment" ||
            tab === "pans" ||
            tab === "shovels" ||
            tab === "museumOres" ||
            tab === "runesTrinkets") && (
            <select
              value={areaFilter}
              onChange={(e) =>
                setAreaFilter(e.target.value as ProgressionAreaId | "all")
              }
              className="min-h-[40px] w-full rounded-lg border border-[#242938] bg-[#12151e] px-3 py-2 text-xs text-[#d1d5e2] sm:min-h-0 sm:w-auto"
            >
              <option value="all">
                {locale === "id" ? "Semua Area" : "All Areas"}
              </option>
              {ALL_PROGRESSION_AREAS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name[locale]}
                </option>
              ))}
            </select>
          )}

          <label
            className={cn(
              "flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#242938] bg-[#12151e] px-3 py-2 text-xs text-[#c5cbdc] sm:min-h-0",
              tab !== "equipment" &&
                tab !== "museumOres" &&
                tab !== "pans" &&
                tab !== "shovels" &&
                tab !== "runesTrinkets" &&
                "col-span-2 sm:col-span-1"
            )}
          >
            <input
              type="checkbox"
              checked={hideLimited}
              onChange={(e) => setHideLimited(e.target.checked)}
              className="accent-[#e5a93b]"
            />
            Hide Limited
          </label>
        </div>
      </div>

      {/* CATEGORY OBTAINMENT GUIDE BANNER */}
      <CategoryObtainmentBanner tab={tab} locale={locale} />

      {/* EQUIPMENT CARDS — HIGH-CONTRAST WHITE TITLES, ZERO NEON CLUTTER */}
      {tab === "equipment" && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredEquipment.map((eq) => (
            <div
              key={eq.id}
              className="surface-card catalog-card-opt flex flex-col justify-between rounded-xl p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-[#1f2433] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#c5cbdc]">
                      {eq.slot}
                    </span>
                    <RarityBadge rarity={eq.rarity} locale={locale} />
                    {eq.isLimited && (
                      <span className="rounded border border-rose-500/30 bg-[#24161a] px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                        Limited
                      </span>
                    )}
                    {eq.maxCopies === 1 && eq.slot === "ring" && (
                      <span className="rounded bg-[#242938] px-1.5 py-0.5 font-mono text-[10px] text-[#9ca3b8]">
                        1-Only
                      </span>
                    )}
                    {eq.requiresBlueprint && (
                      <span className="rounded border border-[#e5a93b]/35 bg-[#211d15] px-1.5 py-0.5 font-mono text-[10px] text-[#e5a93b]">
                        Blueprint
                      </span>
                    )}
                    {eq.minAreaId && !eq.isLimited && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#181c27] px-1.5 py-0.5 font-mono text-[10px] text-[#a5acc0]">
                        <MapPin className="h-2.5 w-2.5 text-[#e5a93b]" />
                        {AREA_META_BY_ID[eq.minAreaId].shortName[locale]}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#e5a93b] tabular-nums">
                    {formatCash(eq.price, eq.currency)}
                  </span>
                </div>

                <h3 className="mt-2.5 font-display text-base font-bold text-[#f4f6fa]">
                  {eq.name}
                </h3>

                <div className="mt-2.5 space-y-1 font-mono text-xs">
                  {Object.entries(eq.stats).map(([k, r]) =>
                    r ? (
                      <div
                        key={k}
                        className="flex items-center justify-between rounded bg-[#181c27] px-2.5 py-1"
                      >
                        <span className="capitalize text-[#9ca3b8]">
                          {k.replace("_", " ")}
                        </span>
                        <span className="text-[#f4f6fa] tabular-nums">
                          {r.max5}
                          {r.isPercent ? "%" : ""}{" "}
                          <span className="text-[#e5a93b]">
                            (6★ {r.max6}
                            {r.isPercent ? "%" : ""})
                          </span>
                        </span>
                      </div>
                    ) : null
                  )}
                  {eq.nightLuck && (
                    <div className="flex items-center justify-between rounded bg-[#181c27] px-2.5 py-1">
                      <span className="text-[#9ca3b8]">Night Luck</span>
                      <span className="text-[#e5a93b]">
                        6★ {eq.nightLuck.max6}
                      </span>
                    </div>
                  )}
                </div>

                {eq.recipeText && (
                  <p className="mt-2.5 text-xs text-[#8b93a8]">
                    <span className="text-[#6c748a]">Recipe: </span>
                    {eq.recipeText}
                  </p>
                )}
                {eq.blueprintGuide && (
                  <p className="mt-1.5 line-clamp-2 text-[11px] text-[#a5acc0]">
                    <span className="font-semibold text-[#e5a93b]">Blueprint: </span>
                    {eq.blueprintGuide}
                  </p>
                )}
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#1e2330] pt-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "equipment", data: eq })
                    }
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1.5 text-xs font-semibold text-[#e5a93b] transition hover:bg-[#e5a93b] hover:text-[#0b0d12] sm:min-h-0 sm:py-1"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                  <Link
                    href={`/?mode=autofill&pinType=${eq.slot}&pinId=${eq.id}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#2a3042] bg-[#181c27] px-2.5 py-1.5 text-xs font-semibold text-[#f4f6fa] transition hover:border-[#e5a93b] hover:text-[#e5a93b] sm:min-h-0 sm:py-1"
                  >
                    <Sliders className="h-3 w-3" />
                    {t("pinToOptimizer")}
                  </Link>
                </div>
                <a
                  href={eq.wikiUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 px-1 text-xs text-[#8b93a8] hover:text-[#f4f6fa] sm:min-h-0"
                >
                  {t("openWiki")}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PANS — MOBILE CARDS (< md) + DESKTOP TABLE (md+) */}
      {tab === "pans" && (
        <>
          <div className="grid gap-3 md:hidden">
            {filteredPans.map((p) => (
              <div
                key={p.id}
                className="surface-card catalog-card-opt rounded-xl p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-[#f4f6fa]">
                      {p.name}
                    </h3>
                    {p.isLimited && (
                      <span className="mt-1 inline-block rounded bg-[#24161a] px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                        Limited
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-[#e5a93b] tabular-nums">
                    {formatCash(p.price, p.currency)}
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-1.5 font-mono text-xs tabular-nums">
                  <div className="flex items-center justify-between rounded bg-[#181c27] px-2.5 py-1.5">
                    <span className="text-[#8b93a8]">Luck</span>
                    <span className="font-bold text-[#f4f6fa]">{p.luck}</span>
                  </div>
                  <div className="flex items-center justify-between rounded bg-[#181c27] px-2.5 py-1.5">
                    <span className="text-[#8b93a8]">Cap</span>
                    <span className="text-[#c5cbdc]">{p.capacity}</span>
                  </div>
                  <div className="flex items-center justify-between rounded bg-[#181c27] px-2.5 py-1.5">
                    <span className="text-[#8b93a8]">Shake Str</span>
                    <span className="text-[#c5cbdc]">{p.shake_strength}</span>
                  </div>
                  <div className="flex items-center justify-between rounded bg-[#181c27] px-2.5 py-1.5">
                    <span className="text-[#8b93a8]">Shake Spd</span>
                    <span className="text-[#c5cbdc]">{p.shake_speed}%</span>
                  </div>
                </div>

                {p.location && (
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#a5acc0]">
                    <MapPin className="h-3 w-3 shrink-0 text-[#e5a93b]" />
                    {p.location}
                  </p>
                )}
                {p.passiveText && (
                  <p className="mt-1 text-xs text-[#9ca3b8]">{p.passiveText}</p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#1e2330] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "pan", data: p })
                    }
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1.5 text-xs font-semibold text-[#e5a93b] hover:bg-[#e5a93b] hover:text-[#0b0d12]"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                  <Link
                    href={`/?mode=autofill&pinType=pan&pinId=${p.id}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#2a3042] bg-[#181c27] px-3 py-1.5 text-xs font-semibold text-[#f4f6fa] hover:border-[#e5a93b] hover:text-[#e5a93b]"
                  >
                    <Sliders className="h-3 w-3" />
                    {t("pinToOptimizer")}
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="surface-card hidden overflow-hidden rounded-xl md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#242938] bg-[#0f121a] font-mono text-[11px] uppercase text-[#8b93a8]">
                    <th className="px-4 py-3">Pan</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Luck</th>
                    <th className="px-4 py-3">Cap</th>
                    <th className="px-4 py-3">Shake Str / Spd</th>
                    <th className="px-4 py-3">{isId ? "Lokasi / Passive" : "Location / Passive"}</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e2330]">
                  {filteredPans.map((p) => (
                    <tr key={p.id} className="hover:bg-[#171b26]">
                      <td className="px-4 py-3 font-semibold text-[#f4f6fa]">
                        {p.name}
                        {p.isLimited && (
                          <span className="ml-2 rounded bg-[#24161a] px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                            Limited
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#e5a93b] tabular-nums">
                        {formatCash(p.price, p.currency)}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-[#f4f6fa] tabular-nums">
                        {p.luck}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#c5cbdc] tabular-nums">
                        {p.capacity}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#9ca3b8] tabular-nums">
                        {p.shake_strength} / {p.shake_speed}%
                      </td>
                      <td className="px-4 py-3 text-[#9ca3b8]">
                        <span className="font-medium text-[#d1d5e2]">
                          {p.location}
                        </span>
                        {p.passiveText && (
                          <span className="block text-[11px] text-[#7c849b]">
                            {p.passiveText}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedGuideItem({ kind: "pan", data: p })
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 font-semibold text-[#e5a93b] transition hover:bg-[#e5a93b] hover:text-[#0b0d12]"
                          >
                            <BookOpen className="h-3 w-3" />
                            {howToGetLabel}
                          </button>
                          <Link
                            href={`/?mode=autofill&pinType=pan&pinId=${p.id}`}
                            className="inline-flex items-center gap-1 rounded-md border border-[#2a3042] bg-[#181c27] px-2.5 py-1 font-semibold text-[#f4f6fa] hover:border-[#e5a93b] hover:text-[#e5a93b]"
                          >
                            {t("pinToOptimizer")}
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* SHOVELS — MOBILE CARDS (< md) + DESKTOP TABLE (md+) */}
      {tab === "shovels" && (
        <>
          <div className="grid gap-3 md:hidden">
            {filteredShovels.map((s) => (
              <div
                key={s.id}
                className="surface-card catalog-card-opt rounded-xl p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-[#f4f6fa]">
                      {s.name}
                    </h3>
                    {s.isLimited && (
                      <span className="mt-1 inline-block rounded bg-[#24161a] px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                        Limited
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-[#e5a93b] tabular-nums">
                    {formatCash(s.price, s.currency)}
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-3 gap-1.5 font-mono text-xs tabular-nums">
                  <div className="rounded bg-[#181c27] px-2 py-1.5 text-center">
                    <p className="text-[10px] text-[#8b93a8]">Dig Str</p>
                    <p className="mt-0.5 font-bold text-[#f4f6fa]">
                      {s.dig_strength}
                    </p>
                  </div>
                  <div className="rounded bg-[#181c27] px-2 py-1.5 text-center">
                    <p className="text-[10px] text-[#8b93a8]">Dig Spd</p>
                    <p className="mt-0.5 text-[#c5cbdc]">{s.dig_speed}%</p>
                  </div>
                  <div className="rounded bg-[#181c27] px-2 py-1.5 text-center">
                    <p className="text-[10px] text-[#8b93a8]">Toughness</p>
                    <p className="mt-0.5 font-semibold text-[#f4f6fa]">
                      T{s.toughness}
                    </p>
                  </div>
                </div>

                {s.location && (
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#a5acc0]">
                    <MapPin className="h-3 w-3 shrink-0 text-[#e5a93b]" />
                    {s.location}
                  </p>
                )}
                {s.passiveText && (
                  <p className="mt-1 text-xs text-[#9ca3b8]">{s.passiveText}</p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#1e2330] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "shovel", data: s })
                    }
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1.5 text-xs font-semibold text-[#e5a93b] hover:bg-[#e5a93b] hover:text-[#0b0d12]"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                  <Link
                    href={`/?mode=autofill&pinType=shovel&pinId=${s.id}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#2a3042] bg-[#181c27] px-3 py-1.5 text-xs font-semibold text-[#f4f6fa] hover:border-[#e5a93b] hover:text-[#e5a93b]"
                  >
                    <Sliders className="h-3 w-3" />
                    {t("pinToOptimizer")}
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="surface-card hidden overflow-hidden rounded-xl md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#242938] bg-[#0f121a] font-mono text-[11px] uppercase text-[#8b93a8]">
                    <th className="px-4 py-3">Shovel</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Dig Str</th>
                    <th className="px-4 py-3">Dig Spd</th>
                    <th className="px-4 py-3">Toughness</th>
                    <th className="px-4 py-3">{isId ? "Lokasi / Passive" : "Location / Passive"}</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e2330]">
                  {filteredShovels.map((s) => (
                    <tr key={s.id} className="hover:bg-[#171b26]">
                      <td className="px-4 py-3 font-semibold text-[#f4f6fa]">
                        {s.name}
                        {s.isLimited && (
                          <span className="ml-2 rounded bg-[#24161a] px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                            Limited
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#e5a93b] tabular-nums">
                        {formatCash(s.price, s.currency)}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-[#f4f6fa] tabular-nums">
                        {s.dig_strength}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#c5cbdc] tabular-nums">
                        {s.dig_speed}%
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-[#f4f6fa]">
                        T{s.toughness}
                      </td>
                      <td className="px-4 py-3 text-[#9ca3b8]">
                        <span className="font-medium text-[#d1d5e2]">
                          {s.location}
                        </span>
                        {s.passiveText && (
                          <span className="block text-[11px] text-[#7c849b]">
                            {s.passiveText}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedGuideItem({ kind: "shovel", data: s })
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 font-semibold text-[#e5a93b] transition hover:bg-[#e5a93b] hover:text-[#0b0d12]"
                          >
                            <BookOpen className="h-3 w-3" />
                            {howToGetLabel}
                          </button>
                          <Link
                            href={`/?mode=autofill&pinType=shovel&pinId=${s.id}`}
                            className="inline-flex items-center gap-1 rounded-md border border-[#2a3042] bg-[#181c27] px-2.5 py-1 font-semibold text-[#f4f6fa] hover:border-[#e5a93b] hover:text-[#e5a93b]"
                          >
                            {t("pinToOptimizer")}
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* PAN ENCHANTS */}
      {tab === "panEnchants" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dataset.panEnchants
            .filter(
              (e) =>
                !q ||
                e.name.toLowerCase().includes(q) ||
                e.effectsText.toLowerCase().includes(q)
            )
            .map((enc) => (
              <div
                key={enc.id}
                className="surface-card flex flex-col justify-between rounded-xl p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#f4f6fa]">
                      {enc.name}
                    </h3>
                    {enc.bookAvailable && (
                      <span className="rounded bg-[#1f2433] px-2 py-0.5 font-mono text-[10px] text-[#e5a93b]">
                        Book
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-[#c5cbdc]">
                    {enc.effectsText}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#6c748a]">
                    Aur {enc.auroriteChance} · Aet {enc.aetheriteChance} · Aem{" "}
                    {enc.aetheriumChance}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#1e2330] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "panEnchant", data: enc })
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 text-xs font-semibold text-[#e5a93b] hover:bg-[#e5a93b] hover:text-[#0b0d12] sm:min-h-0"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                  <Link
                    href={`/?mode=autofill&pinType=panEnchant&pinId=${enc.id}`}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#2a3042] bg-[#181c27] px-2.5 py-1 text-xs font-semibold text-[#f4f6fa] hover:border-[#e5a93b] hover:text-[#e5a93b] sm:min-h-0"
                  >
                    <Sliders className="h-3 w-3" />
                    {t("pinToOptimizer")}
                  </Link>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* SHOVEL ENCHANTS */}
      {tab === "shovelEnchants" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dataset.shovelEnchants
            .filter(
              (e) =>
                !q ||
                e.name.toLowerCase().includes(q) ||
                e.effectsText.toLowerCase().includes(q)
            )
            .map((enc) => (
              <div
                key={enc.id}
                className="surface-card flex flex-col justify-between rounded-xl p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#f4f6fa]">
                      {enc.name}
                    </h3>
                    {enc.seedOfLightLocked && (
                      <span className="rounded bg-[#1f2433] px-2 py-0.5 font-mono text-[10px] text-[#e5a93b]">
                        Seed of Light
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-[#c5cbdc]">
                    {enc.effectsText}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#6c748a]">
                    Aet {enc.aetheriteChance} · Aem {enc.aetheriumChance}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#1e2330] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "shovelEnchant", data: enc })
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 text-xs font-semibold text-[#e5a93b] hover:bg-[#e5a93b] hover:text-[#0b0d12] sm:min-h-0"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                  <Link
                    href={`/?mode=autofill&pinType=shovelEnchant&pinId=${enc.id}`}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#2a3042] bg-[#181c27] px-2.5 py-1 text-xs font-semibold text-[#f4f6fa] hover:border-[#e5a93b] hover:text-[#e5a93b] sm:min-h-0"
                  >
                    <Sliders className="h-3 w-3" />
                    {t("pinToOptimizer")}
                  </Link>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* MUTATIONS */}
      {tab === "mutations" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dataset.equipmentMutations
            .filter(
              (m) =>
                !q ||
                m.name.toLowerCase().includes(q) ||
                m.notes.toLowerCase().includes(q) ||
                (m.obtainmentGuide ?? "").toLowerCase().includes(q)
            )
            .map((m) => (
              <div
                key={m.id}
                className="surface-card flex flex-col justify-between rounded-xl p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[#f4f6fa]">
                      {m.name}
                    </h3>
                    <span className="rounded-md bg-[#1f2433] px-2.5 py-0.5 font-mono text-sm font-bold text-[#e5a93b]">
                      {m.universalMultiplier}×
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#c5cbdc]">{m.notes}</p>
                  {m.obtainmentGuide && (
                    <p className="mt-2 line-clamp-2 text-[11px] text-[#8b93a8]">
                      {m.obtainmentGuide}
                    </p>
                  )}
                </div>
                <div className="mt-3 border-t border-[#1e2330] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "mutation", data: m })
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 text-xs font-semibold text-[#e5a93b] hover:bg-[#e5a93b] hover:text-[#0b0d12] sm:min-h-0"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* MUSEUM ORES — MOBILE CARDS (< md) + DESKTOP TABLE (md+) */}
      {tab === "museumOres" && (
        <>
          <div className="grid gap-2.5 md:hidden">
            {filteredMuseumOres.map((o) => (
              <div
                key={o.id}
                className="surface-card catalog-card-opt rounded-xl p-3.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <h3 className="truncate font-display text-sm font-bold text-[#f4f6fa]">
                      {o.name}
                    </h3>
                    <RarityBadge rarity={o.rarity} locale={locale} />
                  </div>
                  <span className="shrink-0 font-mono font-semibold text-[#e5a93b] tabular-nums">
                    {o.minWeightKg} kg
                  </span>
                </div>
                <p className="mt-2 rounded bg-[#181c27] px-2.5 py-1.5 font-mono text-[11px] text-[#c5cbdc]">
                  {Object.entries(o.boosts)
                    .map(
                      ([k, v]) =>
                        `${v && v > 0 ? "+" : ""}${Math.round((v ?? 0) * 100)}% ${k.replace("_", " ")}`
                    )
                    .join(", ")}
                </p>
                {o.locations && o.locations.length > 0 && (
                  <p className="mt-2 line-clamp-2 text-[11px] text-[#9ca3b8]">
                    <span className="font-semibold text-[#e5a93b]">
                      {isId ? "Lokasi: " : "Spawns: "}
                    </span>
                    {o.locations.slice(0, 4).join(", ")}
                    {o.locations.length > 4
                      ? ` (+${o.locations.length - 4})`
                      : ""}
                  </p>
                )}
                <div className="mt-2.5 border-t border-[#1e2330] pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "museumOre", data: o })
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 text-xs font-semibold text-[#e5a93b] hover:bg-[#e5a93b] hover:text-[#0b0d12]"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="surface-card hidden overflow-hidden rounded-xl md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#242938] bg-[#0f121a] font-mono text-[11px] uppercase text-[#8b93a8]">
                    <th className="px-4 py-3">Ore</th>
                    <th className="px-4 py-3">Rarity</th>
                    <th className="px-4 py-3">Min Weight</th>
                    <th className="px-4 py-3">Museum Boosts</th>
                    <th className="px-4 py-3">{isId ? "Lokasi Deposit" : "Spawn Locations"}</th>
                    <th className="px-4 py-3 text-right">Guide</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e2330]">
                  {filteredMuseumOres.map((o) => (
                    <tr key={o.id} className="hover:bg-[#171b26]">
                      <td className="px-4 py-2.5 font-semibold text-[#f4f6fa]">
                        {o.name}
                      </td>
                      <td className="px-4 py-2.5">
                        <RarityBadge rarity={o.rarity} locale={locale} />
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[#e5a93b] tabular-nums">
                        {o.minWeightKg} kg
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[#c5cbdc]">
                        {Object.entries(o.boosts)
                          .map(
                            ([k, v]) =>
                              `${v && v > 0 ? "+" : ""}${Math.round((v ?? 0) * 100)}% ${k.replace("_", " ")}`
                          )
                          .join(", ")}
                      </td>
                      <td className="max-w-[240px] px-4 py-2.5 text-[11px] text-[#9ca3b8]">
                        {o.locations && o.locations.length > 0
                          ? o.locations.slice(0, 3).join(", ") +
                            (o.locations.length > 3
                              ? ` (+${o.locations.length - 3})`
                              : "")
                          : "—"}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedGuideItem({ kind: "museumOre", data: o })
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 font-semibold text-[#e5a93b] transition hover:bg-[#e5a93b] hover:text-[#0b0d12]"
                        >
                          <BookOpen className="h-3 w-3" />
                          {howToGetLabel}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* MUSEUM MODIFIERS */}
      {tab === "museumMods" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dataset.museumModifiers
            .filter(
              (m) =>
                !q ||
                m.name.toLowerCase().includes(q) ||
                (m.obtainmentGuide ?? "").toLowerCase().includes(q)
            )
            .map((m) => (
              <div
                key={m.id}
                className="surface-card flex flex-col justify-between rounded-xl p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: m.color }}
                      />
                      <h3 className="font-display text-base font-bold text-[#f4f6fa]">
                        {m.name}
                      </h3>
                    </div>
                    {m.sellMultiplier && (
                      <span className="rounded bg-[#1f2433] px-2 py-0.5 font-mono text-xs font-semibold text-[#e5a93b]">
                        {m.sellMultiplier}× Sell
                      </span>
                    )}
                  </div>
                  <p className="mt-2 font-mono text-xs text-[#c5cbdc]">
                    Rider:{" "}
                    {m.stats.length > 0
                      ? `${m.riderStrength === 2 ? "2× " : ""}${m.stats.map((s) => s.replace("_", " ")).join(" + ")}`
                      : "None"}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] text-[#8b93a8]">
                    {m.obtainmentGuide || `Chance: ${m.chanceText}`}
                  </p>
                </div>
                <div className="mt-3 border-t border-[#1e2330] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "museumMod", data: m })
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 text-xs font-semibold text-[#e5a93b] hover:bg-[#e5a93b] hover:text-[#0b0d12] sm:min-h-0"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* RUNES & TRINKETS */}
      {tab === "runesTrinkets" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dataset.trinkets
            .filter(
              (tr) =>
                (!hideLimited || !tr.isLimited) &&
                (areaFilter === "all" ||
                  (tr.areaIds ?? []).includes(areaFilter)) &&
                (!q ||
                  tr.name.toLowerCase().includes(q) ||
                  tr.perkText.toLowerCase().includes(q) ||
                  tr.location.toLowerCase().includes(q) ||
                  tr.obtainment.toLowerCase().includes(q))
            )
            .map((tr) => (
              <div
                key={tr.id}
                className="surface-card flex flex-col justify-between rounded-xl p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-[#1f2433] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#e5a93b]">
                      Pan Trinket
                    </span>
                    {tr.location && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#181c27] px-1.5 py-0.5 font-mono text-[10px] text-[#a5acc0]">
                        <MapPin className="h-2.5 w-2.5 text-[#e5a93b]" />
                        {tr.location}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#f4f6fa]">
                    {tr.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#c5cbdc]">{tr.perkText}</p>
                  <p className="mt-2 text-[11px] text-[#8b93a8]">
                    {tr.obtainment}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#1e2330] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "trinket", data: tr })
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 text-xs font-semibold text-[#e5a93b] hover:bg-[#e5a93b] hover:text-[#0b0d12] sm:min-h-0"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                  <Link
                    href={`/?mode=autofill&pinType=trinket&pinId=${tr.id}`}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#2a3042] bg-[#181c27] px-2.5 py-1 text-xs font-semibold text-[#f4f6fa] hover:border-[#e5a93b] hover:text-[#e5a93b] sm:min-h-0"
                  >
                    <Sliders className="h-3 w-3" />
                    {t("pinToOptimizer")}
                  </Link>
                </div>
              </div>
            ))}

          {dataset.runes
            .filter(
              (r) =>
                (areaFilter === "all" ||
                  (r.areaIds ?? []).includes(areaFilter)) &&
                (!q ||
                  r.name.toLowerCase().includes(q) ||
                  r.description.toLowerCase().includes(q) ||
                  r.location.toLowerCase().includes(q))
            )
            .map((r) => (
              <div
                key={r.id}
                className="surface-card flex flex-col justify-between rounded-xl p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-[#1f2433] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#9ca3b8]">
                      Rune
                    </span>
                    {r.areaIds?.[0] && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#181c27] px-1.5 py-0.5 font-mono text-[10px] text-[#a5acc0]">
                        <MapPin className="h-2.5 w-2.5 text-[#e5a93b]" />
                        {AREA_META_BY_ID[r.areaIds[0]].shortName[locale]}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#f4f6fa]">
                    {r.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#c5cbdc]">{r.description}</p>
                  <p className="mt-2 line-clamp-2 text-[11px] text-[#8b93a8]">
                    {r.location}
                  </p>
                </div>
                <div className="mt-3 border-t border-[#1e2330] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "rune", data: r })
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 text-xs font-semibold text-[#e5a93b] hover:bg-[#e5a93b] hover:text-[#0b0d12] sm:min-h-0"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* POTIONS, TOTEMS & PERMANENT BUFFS */}
      {tab === "potionsBuffs" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dataset.potions
            .filter(
              (p) =>
                !q ||
                p.name.toLowerCase().includes(q) ||
                p.effectText.toLowerCase().includes(q) ||
                p.vendor.toLowerCase().includes(q)
            )
            .map((p) => (
              <div
                key={p.id}
                className="surface-card flex flex-col justify-between rounded-xl p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#1f2433] px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                      POTION
                    </span>
                    <span className="font-mono text-xs text-[#e5a93b]">
                      {p.costText}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#f4f6fa]">
                    {p.name}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#c5cbdc]">
                    {p.effectText}
                  </p>
                  <p className="mt-1.5 text-[11px] text-[#8b93a8]">{p.vendor}</p>
                </div>
                <div className="mt-3 border-t border-[#1e2330] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "potion", data: p })
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 text-xs font-semibold text-[#e5a93b] hover:bg-[#e5a93b] hover:text-[#0b0d12] sm:min-h-0"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                </div>
              </div>
            ))}
          {dataset.totems
            .filter(
              (tot) =>
                !q ||
                tot.name.toLowerCase().includes(q) ||
                tot.description.toLowerCase().includes(q)
            )
            .map((tot) => (
              <div
                key={tot.id}
                className="surface-card flex flex-col justify-between rounded-xl p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#1f2433] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#e5a93b]">
                      TOTEM
                    </span>
                    <span className="font-mono text-xs text-[#e5a93b]">
                      {tot.costText}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#f4f6fa]">
                    {tot.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#c5cbdc]">
                    {tot.description}
                  </p>
                </div>
                <div className="mt-3 border-t border-[#1e2330] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "totem", data: tot })
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 text-xs font-semibold text-[#e5a93b] hover:bg-[#e5a93b] hover:text-[#0b0d12] sm:min-h-0"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                </div>
              </div>
            ))}
          {dataset.permanentBuffs
            .filter(
              (pb) =>
                !q ||
                pb.name.toLowerCase().includes(q) ||
                pb.description.toLowerCase().includes(q) ||
                pb.source.toLowerCase().includes(q)
            )
            .map((pb) => (
              <div
                key={pb.id}
                className="surface-card flex flex-col justify-between rounded-xl p-4"
              >
                <div>
                  <span className="rounded bg-[#1f2433] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#9ca3b8]">
                    {pb.isMvp ? "WEEKLY MVP" : "PERMANENT BUFF"}
                  </span>
                  <h3 className="mt-2 font-display text-base font-bold text-[#f4f6fa]">
                    {pb.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#c5cbdc]">{pb.description}</p>
                  <p className="mt-1.5 text-[11px] text-[#8b93a8]">
                    {pb.source}
                  </p>
                </div>
                <div className="mt-3 border-t border-[#1e2330] pt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedGuideItem({ kind: "permBuff", data: pb })
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#e5a93b]/45 bg-[#211d15] px-2.5 py-1 text-xs font-semibold text-[#e5a93b] hover:bg-[#e5a93b] hover:text-[#0b0d12] sm:min-h-0"
                  >
                    <BookOpen className="h-3 w-3" />
                    {howToGetLabel}
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* ITEM OBTAINMENT GUIDE MODAL / MOBILE BOTTOM SHEET */}
      <ItemObtainmentModal
        item={selectedGuideItem}
        locale={locale}
        onClose={() => setSelectedGuideItem(null)}
      />
    </div>
  );
}
