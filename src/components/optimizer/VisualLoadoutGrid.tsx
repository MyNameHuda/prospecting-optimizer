"use client";

import { memo, useMemo } from "react";
import { Lock, Unlock } from "lucide-react";
import { useLocale } from "next-intl";
import type {
  BuildLoadout,
  Locale,
  MirahezeDataset,
  PinnedSlots,
  RarityTier,
} from "@/types/optimizer";
import { RarityBadge } from "@/components/ui/Badges";
import { cn, formatCash } from "@/lib/utils";

const RARITY_ORDER_DESC: RarityTier[] = [
  "exotic",
  "mythic",
  "legendary",
  "epic",
  "rare",
  "uncommon",
  "common",
];

function PinButton({
  isPinned,
  onClick,
}: {
  isPinned: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition sm:min-h-0 sm:px-2 sm:py-0.5",
        isPinned
          ? "border-[#e5a93b] bg-[#e5a93b]/15 text-[#e5a93b]"
          : "border-[#2a3042] bg-[#12151e] text-[#8b93a8] hover:border-[#3b435c] hover:text-[#f4f6fa]"
      )}
    >
      {isPinned ? (
        <>
          <Lock className="h-3 w-3" /> Pinned
        </>
      ) : (
        <>
          <Unlock className="h-3 w-3" /> Pin
        </>
      )}
    </button>
  );
}

export const EquipmentLoadoutView = memo(function EquipmentLoadoutView({
  loadout,
  pinned,
  dataset,
  includeRunes,
  includeTrinket,
  onTogglePin,
  onUpdateLoadout,
}: {
  loadout: BuildLoadout;
  pinned: PinnedSlots;
  dataset: MirahezeDataset;
  includeRunes: boolean;
  includeTrinket: boolean;
  onTogglePin: (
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
  ) => void;
  onUpdateLoadout: (next: BuildLoadout) => void;
}) {
  const locale = useLocale() as Locale;

  // Pre-memoize lookup maps & static <option> lists once per dataset!
  const maps = useMemo(
    () => ({
      pans: new Map(dataset.pans.map((p) => [p.id, p])),
      shovels: new Map(dataset.shovels.map((s) => [s.id, s])),
      panEnchants: new Map(dataset.panEnchants.map((e) => [e.id, e])),
      shovelEnchants: new Map(dataset.shovelEnchants.map((e) => [e.id, e])),
      trinkets: new Map(dataset.trinkets.map((t) => [t.id, t])),
      equipment: new Map(dataset.equipment.map((e) => [e.id, e])),
      runes: new Map(dataset.runes.map((r) => [r.id, r])),
    }),
    [dataset]
  );

  const optionLists = useMemo(() => {
    const rings = dataset.equipment.filter((e) => e.slot === "ring");
    const necklaces = dataset.equipment.filter((e) => e.slot === "necklace");
    const charms = dataset.equipment.filter((e) => e.slot === "charm");

    return {
      pans: dataset.pans.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name} ({formatCash(p.price, p.currency)})
        </option>
      )),
      shovels: dataset.shovels.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name} (T{s.toughness} · {formatCash(s.price, s.currency)})
        </option>
      )),
      panEnchants: dataset.panEnchants.map((enc) => (
        <option key={enc.id} value={enc.id}>
          {enc.name}
        </option>
      )),
      shovelEnchants: dataset.shovelEnchants.map((enc) => (
        <option key={enc.id} value={enc.id}>
          {enc.name}
        </option>
      )),
      trinkets: dataset.trinkets.map((tr) => (
        <option key={tr.id} value={tr.id}>
          {tr.name}
        </option>
      )),
      necklaces: necklaces.map((n) => (
        <option key={n.id} value={n.id}>
          {n.name} {n.isLimited ? "(Limited)" : ""}
        </option>
      )),
      charms: charms.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name} {c.isLimited ? "(Limited)" : ""}
        </option>
      )),
      rings: rings.map((r) => (
        <option key={r.id} value={r.id}>
          {r.name}
        </option>
      )),
      mutationsFull: dataset.equipmentMutations.map((m) => (
        <option key={m.id} value={m.id}>
          {m.name} ({m.universalMultiplier}x)
        </option>
      )),
      mutationsShort: dataset.equipmentMutations.map((m) => (
        <option key={m.id} value={m.id}>
          {m.name}
        </option>
      )),
    };
  }, [dataset]);

  const pan = maps.pans.get(loadout.panId);
  const shovel = maps.shovels.get(loadout.shovelId);
  const panEnc = loadout.panEnchantId
    ? maps.panEnchants.get(loadout.panEnchantId)
    : undefined;
  const shvEnc = loadout.shovelEnchantId
    ? maps.shovelEnchants.get(loadout.shovelEnchantId)
    : undefined;
  const trinket = loadout.trinketId
    ? maps.trinkets.get(loadout.trinketId)
    : undefined;
  const necklace = loadout.necklaceId
    ? maps.equipment.get(loadout.necklaceId)
    : null;
  const charm = loadout.charmId ? maps.equipment.get(loadout.charmId) : null;

  return (
    <div className="space-y-5">
      {/* SECTION 1: CORE TOOLS (PAN + SHOVEL) */}
      <div className="grid gap-3 md:grid-cols-2">
        <div
          className={cn(
            "surface-inset rounded-xl p-4",
            pinned.panId && "border-[#e5a93b]/60"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8b93a8]">
              Pan
            </span>
            <PinButton
              isPinned={Boolean(pinned.panId)}
              onClick={() => onTogglePin("panId", loadout.panId)}
            />
          </div>

          <select
            value={loadout.panId}
            onChange={(e) =>
              onUpdateLoadout({ ...loadout, panId: e.target.value })
            }
            className="mt-2 w-full rounded-lg border border-[#2a3042] bg-[#12151e] px-3 py-2 text-sm font-semibold text-[#f4f6fa] outline-none focus:border-[#e5a93b]"
          >
            {optionLists.pans}
          </select>

          {pan && (
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-[#9ca3b8]">
              <span>Luck {pan.luck}</span>
              <span>Cap {pan.capacity}</span>
              <span>Str {pan.shake_strength}</span>
              <span>Spd {pan.shake_speed}%</span>
            </div>
          )}
          {pan?.passiveText && (
            <p className="mt-1.5 text-xs text-[#8b93a8]">{pan.passiveText}</p>
          )}

          <div className="mt-3.5 grid gap-2.5 border-t border-[#242938] pt-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] text-[#8b93a8]">
                <span>Pan Enchant</span>
                <button
                  type="button"
                  onClick={() =>
                    onTogglePin("panEnchantId", loadout.panEnchantId)
                  }
                  className={cn(
                    "font-medium transition",
                    pinned.panEnchantId
                      ? "text-[#e5a93b]"
                      : "text-[#6c748a] hover:text-[#f4f6fa]"
                  )}
                >
                  {pinned.panEnchantId ? "Pinned" : "Pin"}
                </button>
              </div>
              <select
                value={loadout.panEnchantId ?? ""}
                onChange={(e) =>
                  onUpdateLoadout({
                    ...loadout,
                    panEnchantId: e.target.value || null,
                  })
                }
                className="w-full min-w-0 rounded-lg border border-[#2a3042] bg-[#12151e] px-2.5 py-2 text-xs font-medium text-[#f4f6fa] outline-none focus:border-[#e5a93b] sm:py-1.5"
              >
                <option value="">None</option>
                {optionLists.panEnchants}
              </select>
              {panEnc && (
                <p className="mt-1 line-clamp-2 text-[11px] text-[#7c849b]">
                  {panEnc.effectsText}
                </p>
              )}
            </div>

            {includeTrinket && (
              <div>
                <div className="mb-1 flex items-center justify-between text-[11px] text-[#8b93a8]">
                  <span>Trinket</span>
                  <button
                    type="button"
                    onClick={() => onTogglePin("trinketId", loadout.trinketId)}
                    className={cn(
                      "font-medium transition",
                      pinned.trinketId
                        ? "text-[#e5a93b]"
                        : "text-[#6c748a] hover:text-[#f4f6fa]"
                    )}
                  >
                    {pinned.trinketId ? "Pinned" : "Pin"}
                  </button>
                </div>
                <select
                  value={loadout.trinketId ?? ""}
                  onChange={(e) =>
                    onUpdateLoadout({
                      ...loadout,
                      trinketId: e.target.value || null,
                    })
                  }
                  className="w-full min-w-0 rounded-lg border border-[#2a3042] bg-[#12151e] px-2.5 py-2 text-xs font-medium text-[#f4f6fa] outline-none focus:border-[#e5a93b] sm:py-1.5"
                >
                  <option value="">None</option>
                  {optionLists.trinkets}
                </select>
                {trinket && (
                  <p className="mt-1 line-clamp-2 text-[11px] text-[#7c849b]">
                    {trinket.perkText}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div
          className={cn(
            "surface-inset rounded-xl p-4",
            pinned.shovelId && "border-[#e5a93b]/60"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8b93a8]">
              Shovel
            </span>
            <PinButton
              isPinned={Boolean(pinned.shovelId)}
              onClick={() => onTogglePin("shovelId", loadout.shovelId)}
            />
          </div>

          <select
            value={loadout.shovelId}
            onChange={(e) =>
              onUpdateLoadout({ ...loadout, shovelId: e.target.value })
            }
            className="mt-2 w-full rounded-lg border border-[#2a3042] bg-[#12151e] px-3 py-2 text-sm font-semibold text-[#f4f6fa] outline-none focus:border-[#e5a93b]"
          >
            {optionLists.shovels}
          </select>

          {shovel && (
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-[#9ca3b8]">
              <span>Dig Str {shovel.dig_strength}</span>
              <span>Dig Spd {shovel.dig_speed}%</span>
              <span>Toughness {shovel.toughness}</span>
            </div>
          )}
          {shovel?.passiveText && (
            <p className="mt-1.5 text-xs text-[#8b93a8]">{shovel.passiveText}</p>
          )}

          <div className="mt-3.5 border-t border-[#242938] pt-3">
            <div className="mb-1 flex items-center justify-between text-[11px] text-[#8b93a8]">
              <span>Shovel Enchant</span>
              <button
                type="button"
                onClick={() =>
                  onTogglePin("shovelEnchantId", loadout.shovelEnchantId)
                }
                className={cn(
                  "font-medium transition",
                  pinned.shovelEnchantId
                    ? "text-[#e5a93b]"
                    : "text-[#6c748a] hover:text-[#f4f6fa]"
                )}
              >
                {pinned.shovelEnchantId ? "Pinned" : "Pin"}
              </button>
            </div>
            <select
              value={loadout.shovelEnchantId ?? ""}
              onChange={(e) =>
                onUpdateLoadout({
                  ...loadout,
                  shovelEnchantId: e.target.value || null,
                })
              }
              className="w-full min-w-0 rounded-lg border border-[#2a3042] bg-[#12151e] px-2.5 py-2 text-xs font-medium text-[#f4f6fa] outline-none focus:border-[#e5a93b] sm:py-1.5"
            >
              <option value="">None</option>
              {optionLists.shovelEnchants}
            </select>
            {shvEnc && (
              <p className="mt-1 text-[11px] text-[#7c849b]">
                {shvEnc.effectsText}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: NECKLACE & CHARM */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div
          className={cn(
            "surface-inset rounded-xl p-3.5",
            pinned.necklaceId && "border-[#e5a93b]/60"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8b93a8]">
                Necklace
              </span>
              {necklace && (
                <RarityBadge rarity={necklace.rarity} locale={locale} />
              )}
            </div>
            <PinButton
              isPinned={Boolean(pinned.necklaceId)}
              onClick={() => onTogglePin("necklaceId", loadout.necklaceId)}
            />
          </div>

          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <select
              value={loadout.necklaceId ?? ""}
              onChange={(e) =>
                onUpdateLoadout({
                  ...loadout,
                  necklaceId: e.target.value || null,
                })
              }
              className="w-full min-w-0 rounded-lg border border-[#2a3042] bg-[#12151e] px-2.5 py-2 text-xs font-semibold text-[#f4f6fa] outline-none focus:border-[#e5a93b] sm:col-span-2 sm:py-1.5"
            >
              <option value="">None</option>
              {optionLists.necklaces}
            </select>
            <select
              value={loadout.necklaceMutationId}
              onChange={(e) =>
                onUpdateLoadout({
                  ...loadout,
                  necklaceMutationId: e.target.value,
                })
              }
              className="w-full min-w-0 rounded-lg border border-[#2a3042] bg-[#12151e] px-2 py-2 font-mono text-xs text-[#d1d5e2] outline-none focus:border-[#e5a93b] sm:py-1.5"
            >
              {optionLists.mutationsFull}
            </select>
          </div>
        </div>

        <div
          className={cn(
            "surface-inset rounded-xl p-3.5",
            pinned.charmId && "border-[#e5a93b]/60"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8b93a8]">
                Charm
              </span>
              {charm && <RarityBadge rarity={charm.rarity} locale={locale} />}
            </div>
            <PinButton
              isPinned={Boolean(pinned.charmId)}
              onClick={() => onTogglePin("charmId", loadout.charmId)}
            />
          </div>

          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <select
              value={loadout.charmId ?? ""}
              onChange={(e) =>
                onUpdateLoadout({
                  ...loadout,
                  charmId: e.target.value || null,
                })
              }
              className="w-full min-w-0 rounded-lg border border-[#2a3042] bg-[#12151e] px-2.5 py-2 text-xs font-semibold text-[#f4f6fa] outline-none focus:border-[#e5a93b] sm:col-span-2 sm:py-1.5"
            >
              <option value="">None</option>
              {optionLists.charms}
            </select>
            <select
              value={loadout.charmMutationId}
              onChange={(e) =>
                onUpdateLoadout({
                  ...loadout,
                  charmMutationId: e.target.value,
                })
              }
              className="w-full min-w-0 rounded-lg border border-[#2a3042] bg-[#12151e] px-2 py-2 font-mono text-xs text-[#d1d5e2] outline-none focus:border-[#e5a93b] sm:py-1.5"
            >
              {optionLists.mutationsFull}
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 3: RINGS GRID */}
      <div className="space-y-2.5">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8b93a8]">
          Rings ({loadout.rings.length} Slots · Quality{" "}
          <span className="text-[#e5a93b]">
            {loadout.qualityTier.toUpperCase()}
          </span>
          )
        </h3>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {loadout.rings.map((ringSlot, idx) => {
            const item = maps.equipment.get(ringSlot.itemId);
            const isPinned = Boolean(pinned.ringIds?.[idx]);

            return (
              <div
                key={idx}
                className={cn(
                  "surface-inset rounded-xl p-3 transition",
                  isPinned && "border-[#e5a93b]/60"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#6c748a]">
                      #{idx + 1}
                    </span>
                    {item && (
                      <RarityBadge rarity={item.rarity} locale={locale} />
                    )}
                    {item?.maxCopies === 1 && (
                      <span className="rounded bg-[#242938] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#9ca3b8]">
                        1-Only
                      </span>
                    )}
                  </div>
                  <PinButton
                    isPinned={isPinned}
                    onClick={() => onTogglePin("ring", ringSlot.itemId, idx)}
                  />
                </div>

                <div className="mt-2 grid grid-cols-[minmax(0,1fr)_116px] gap-2 sm:grid-cols-3">
                  <select
                    value={ringSlot.itemId}
                    onChange={(e) => {
                      const next = [...loadout.rings];
                      next[idx] = { ...ringSlot, itemId: e.target.value };
                      onUpdateLoadout({ ...loadout, rings: next });
                    }}
                    className="w-full min-w-0 rounded-lg border border-[#2a3042] bg-[#12151e] px-2.5 py-2 text-xs font-semibold text-[#f4f6fa] outline-none focus:border-[#e5a93b] sm:col-span-2 sm:py-1.5"
                  >
                    {optionLists.rings}
                  </select>

                  <select
                    value={ringSlot.mutationId}
                    onChange={(e) => {
                      const next = [...loadout.rings];
                      next[idx] = { ...ringSlot, mutationId: e.target.value };
                      onUpdateLoadout({ ...loadout, rings: next });
                    }}
                    className="w-full min-w-0 rounded-lg border border-[#2a3042] bg-[#12151e] px-2 py-2 font-mono text-xs text-[#d1d5e2] outline-none focus:border-[#e5a93b] sm:py-1.5"
                  >
                    {optionLists.mutationsShort}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 4: ACTIVE RUNES */}
      {includeRunes && (
        <div className="surface-inset rounded-xl p-3.5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8b93a8]">
            Active Runes ({loadout.runeIds.length})
          </p>
          {loadout.runeIds.length === 0 ? (
            <p className="mt-2 text-xs text-[#6c748a]">
              {locale === "id"
                ? "Tidak ada Rune yang memengaruhi stat target saat ini."
                : "No Runes boost the active target stat under current conditions."}
            </p>
          ) : (
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {loadout.runeIds.map((rId) => {
                const rune = maps.runes.get(rId);
                if (!rune) return null;
                return (
                  <div
                    key={rId}
                    className="rounded-lg border border-[#242938] bg-[#12151e] px-3 py-2"
                  >
                    <p className="text-xs font-semibold text-[#f4f6fa]">
                      {rune.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#8b93a8]">
                      {rune.description}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export const MuseumLoadoutView = memo(function MuseumLoadoutView({
  loadout,
  dataset,
  includeMuseum,
  onUpdateLoadout,
}: {
  loadout: BuildLoadout;
  dataset: MirahezeDataset;
  includeMuseum: boolean;
  onUpdateLoadout: (next: BuildLoadout) => void;
}) {
  const locale = useLocale() as Locale;

  const { oreMap, oreOptionsByRarity, modOptions } = useMemo(() => {
    const oMap = new Map(dataset.museumOres.map((o) => [o.id, o]));
    const byRarity = {} as Record<RarityTier, React.ReactNode[]>;
    for (const r of RARITY_ORDER_DESC) {
      byRarity[r] = dataset.museumOres
        .filter((o) => o.rarity === r)
        .map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ));
    }
    const mods = dataset.museumModifiers
      .filter((m) => m.stats.length > 0)
      .map((m) => (
        <option key={m.id} value={m.id}>
          {m.name}
        </option>
      ));
    return { oreMap: oMap, oreOptionsByRarity: byRarity, modOptions: mods };
  }, [dataset]);

  if (!includeMuseum || loadout.museumSlots.length === 0) {
    return (
      <div className="surface-inset rounded-xl p-8 text-center text-sm text-[#8b93a8]">
        {locale === "id"
          ? "Layer Museum sedang dimatikan. Aktifkan Museum pada pengaturan di atas untuk mengoptimalkan 18 slot pedestal."
          : "Museum layer is disabled. Enable Museum in the settings above to optimize all 18 display pedestals."}
      </div>
    );
  }

  return (
    <>
      {/* MOBILE MUSEUM CARD LIST (< md — ZERO HORIZONTAL TABLE SCROLL) */}
      <div className="space-y-2.5 md:hidden">
        {RARITY_ORDER_DESC.flatMap((rarity) => {
          const indices = loadout.museumSlots
            .map((s, idx) => ({ s, idx }))
            .filter((x) => x.s.rarity === rarity);

          return indices.map(({ s, idx }) => {
            const ore = oreMap.get(s.oreId);
            return (
              <div key={idx} className="surface-inset rounded-xl p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#6c748a]">
                      #{idx + 1}
                    </span>
                    <RarityBadge rarity={rarity} locale={locale} />
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#e5a93b] tabular-nums">
                    {ore ? `Min ${ore.minWeightKg} kg` : "—"}
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-2">
                  <select
                    value={s.oreId}
                    onChange={(e) => {
                      const next = [...loadout.museumSlots];
                      next[idx] = { ...s, oreId: e.target.value };
                      onUpdateLoadout({ ...loadout, museumSlots: next });
                    }}
                    className="w-full min-w-0 rounded-lg border border-[#2a3042] bg-[#12151e] px-2.5 py-2 text-xs font-semibold text-[#f4f6fa] outline-none focus:border-[#e5a93b]"
                  >
                    {oreOptionsByRarity[rarity]}
                  </select>
                  <select
                    value={s.modifierId}
                    onChange={(e) => {
                      const next = [...loadout.museumSlots];
                      next[idx] = { ...s, modifierId: e.target.value };
                      onUpdateLoadout({ ...loadout, museumSlots: next });
                    }}
                    className="w-full min-w-0 rounded-lg border border-[#2a3042] bg-[#12151e] px-2.5 py-2 font-mono text-xs text-[#d1d5e2] outline-none focus:border-[#e5a93b]"
                  >
                    {modOptions}
                  </select>
                </div>

                {ore && (
                  <p className="mt-2 font-mono text-[11px] text-[#9ca3b8]">
                    {Object.entries(ore.boosts)
                      .map(
                        ([k, v]) =>
                          `${v && v > 0 ? "+" : ""}${Math.round((v ?? 0) * 100)}% ${k.replace("_", " ")}`
                      )
                      .join(", ")}
                  </p>
                )}
              </div>
            );
          });
        })}
      </div>

      {/* DESKTOP MUSEUM TABLE (md+) */}
      <div className="hidden overflow-hidden rounded-xl border border-[#242938] bg-[#12151e] md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#242938] bg-[#0f121a] font-mono text-[11px] uppercase text-[#8b93a8]">
              <th className="px-3.5 py-2.5">Rarity</th>
              <th className="px-3.5 py-2.5">Museum Mineral</th>
              <th className="px-3.5 py-2.5">Modifier Rider</th>
              <th className="px-3.5 py-2.5">Min Weight</th>
              <th className="px-3.5 py-2.5">Ore Boost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e2330]">
            {RARITY_ORDER_DESC.flatMap((rarity) => {
              const indices = loadout.museumSlots
                .map((s, idx) => ({ s, idx }))
                .filter((x) => x.s.rarity === rarity);

              return indices.map(({ s, idx }) => {
                const ore = oreMap.get(s.oreId);
                return (
                  <tr key={idx} className="hover:bg-[#171b26]">
                    <td className="px-3.5 py-2">
                      <RarityBadge rarity={rarity} locale={locale} />
                    </td>
                    <td className="px-3.5 py-2">
                      <select
                        value={s.oreId}
                        onChange={(e) => {
                          const next = [...loadout.museumSlots];
                          next[idx] = { ...s, oreId: e.target.value };
                          onUpdateLoadout({ ...loadout, museumSlots: next });
                        }}
                        className="w-full rounded-md border border-[#2a3042] bg-[#181c27] px-2.5 py-1 text-xs font-semibold text-[#f4f6fa] outline-none focus:border-[#e5a93b]"
                      >
                        {oreOptionsByRarity[rarity]}
                      </select>
                    </td>
                    <td className="px-3.5 py-2">
                      <select
                        value={s.modifierId}
                        onChange={(e) => {
                          const next = [...loadout.museumSlots];
                          next[idx] = { ...s, modifierId: e.target.value };
                          onUpdateLoadout({ ...loadout, museumSlots: next });
                        }}
                        className="w-full rounded-md border border-[#2a3042] bg-[#181c27] px-2 py-1 font-mono text-xs text-[#d1d5e2] outline-none focus:border-[#e5a93b]"
                      >
                        {modOptions}
                      </select>
                    </td>
                    <td className="px-3.5 py-2 font-mono text-[#e5a93b] tabular-nums">
                      {ore ? `${ore.minWeightKg} kg` : "—"}
                    </td>
                    <td className="px-3.5 py-2 font-mono text-[11px] text-[#9ca3b8]">
                      {ore
                        ? Object.entries(ore.boosts)
                            .map(
                              ([k, v]) =>
                                `${v && v > 0 ? "+" : ""}${Math.round((v ?? 0) * 100)}% ${k.replace("_", " ")}`
                            )
                            .join(", ")
                        : "—"}
                    </td>
                  </tr>
                );
              });
            })}
          </tbody>
        </table>
      </div>
    </div>
    </>
  );
});
