import type {
  AllStatKey,
  BuffConfig,
  BuildLoadout,
  CoreStatKey,
  DerivedGameplayMetrics,
  EquipmentData,
  EquipmentMutationData,
  MirahezeDataset,
  PanData,
  PanEnchantData,
  QualityTier,
  StatBreakdownLine,
  StatMap,
  StatRange,
} from "@/types/optimizer";

export const ALL_CORE_STATS: CoreStatKey[] = [
  "luck",
  "capacity",
  "dig_strength",
  "dig_speed",
  "shake_strength",
  "shake_speed",
  "size_boost",
  "sell_boost",
  "modifier_boost",
];

export const CORE_STAT_INDEX: Record<CoreStatKey, number> = {
  luck: 0,
  capacity: 1,
  dig_strength: 2,
  dig_speed: 3,
  shake_strength: 4,
  shake_speed: 5,
  size_boost: 6,
  sell_boost: 7,
  modifier_boost: 8,
};

export const DEFAULT_BUFF_CONFIG: BuffConfig = {
  includeMuseum: true,
  museumTier: "full",
  includeRunes: true,
  runeSlots: 5,
  includeTrinket: true,
  includePermanentBuffs: true,
  permanentBuffIds: [
    "traders-recommendation",
    "lighthouse-blessing",
    "ancient-blessing",
    "blessing-of-the-spirits",
    "daily-login-experience",
  ],
  mvpId: "mvp-prospector",
  locationMasteryPct: 25,
  questFlatLuck: 150,
  includeTemporaryBuffs: false,
  potionIds: [],
  totemIds: [],
  friendshipPlayers: 1,
  xpCookieActive: false,
  friendsOnline: 0,
  meteorShowerActive: false,
  weatherEventActive: false,
  solarMagnifierActive: false,
  volcanicEruptionActive: false,
  modifierSurgeActive: false,
  isNightTime: false,
  isSunlight: true,
  isAlone: true,
  allowPurityRune: false,
};

/** Fast numeric rounding without string allocations */
const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;
const r3 = (n: number) => Math.round(n * 1000) / 1000;
const r4 = (n: number) => Math.round(n * 10000) / 10000;

export function resolveStatRange(range: StatRange, quality: QualityTier): number {
  if (quality === "min") return range.min;
  if (quality === "avg") return r2((range.min + range.max5) * 0.5);
  if (quality === "max5") return range.max5;
  return range.max6;
}

export function computeEquipmentItemStats(
  item: EquipmentData,
  mutation: EquipmentMutationData | undefined,
  quality: QualityTier,
  isNightTime: boolean
): StatMap {
  const mult = mutation?.universalMultiplier ?? 1;
  const out: StatMap = {};

  const stats = item.stats;
  for (const k in stats) {
    const key = k as AllStatKey;
    const range = stats[key];
    if (!range) continue;
    out[key] = r2(resolveStatRange(range, quality) * mult);
  }

  if (isNightTime && item.nightLuck) {
    out.luck = r2((out.luck ?? 0) + resolveStatRange(item.nightLuck, quality) * mult);
  }

  const bonuses = mutation?.additiveBonuses;
  if (bonuses) {
    for (const k in bonuses) {
      const key = k as AllStatKey;
      const bonus = bonuses[key];
      if (!bonus) continue;
      out[key] = r2((out[key] ?? 0) + bonus);
    }
  }

  return out;
}

export function computeEnchantedPanStats(
  pan: PanData,
  enchant: PanEnchantData | undefined
): StatMap {
  const base: StatMap = {
    luck: pan.luck,
    capacity: pan.capacity,
    shake_strength: pan.shake_strength,
    shake_speed: pan.shake_speed,
    size_boost: pan.passiveStats.size_boost ?? 0,
    sell_boost: pan.passiveStats.sell_boost ?? 0,
    modifier_boost: pan.passiveStats.modifier_boost ?? 0,
    dig_strength: pan.passiveStats.dig_strength ?? 0,
    dig_speed: pan.passiveStats.dig_speed ?? 0,
  };

  if (!enchant) return base;

  const out: StatMap = { ...base };
  for (let i = 0; i < 9; i++) {
    const stat = ALL_CORE_STATS[i];
    const mult = enchant.panMult[stat] ?? 1;
    const flat = enchant.panFlat[stat] ?? 0;
    let next = (base[stat] ?? 0) * mult + flat;
    if (
      stat === "luck" ||
      stat === "capacity" ||
      stat === "shake_strength" ||
      stat === "shake_speed"
    ) {
      if (next < 0) next = 0;
    }
    out[stat] = r2(next);
  }
  return out;
}

export interface DatasetIndex {
  pans: Map<string, PanData>;
  shovels: Map<string, MirahezeDataset["shovels"][number]>;
  panEnchants: Map<string, PanEnchantData>;
  shovelEnchants: Map<string, MirahezeDataset["shovelEnchants"][number]>;
  trinkets: Map<string, MirahezeDataset["trinkets"][number]>;
  mutations: Map<string, EquipmentMutationData>;
  equipment: Map<string, EquipmentData>;
  museumOres: Map<string, MirahezeDataset["museumOres"][number]>;
  museumModifiers: Map<string, MirahezeDataset["museumModifiers"][number]>;
  runes: Map<string, MirahezeDataset["runes"][number]>;
  potions: Map<string, MirahezeDataset["potions"][number]>;
  totems: Map<string, MirahezeDataset["totems"][number]>;
  permanentBuffs: Map<string, MirahezeDataset["permanentBuffs"][number]>;
}

const datasetIndexCache = new WeakMap<MirahezeDataset, DatasetIndex>();

export function getDatasetIndex(dataset: MirahezeDataset): DatasetIndex {
  let idx = datasetIndexCache.get(dataset);
  if (idx) return idx;
  idx = {
    pans: new Map(dataset.pans.map((x) => [x.id, x])),
    shovels: new Map(dataset.shovels.map((x) => [x.id, x])),
    panEnchants: new Map(dataset.panEnchants.map((x) => [x.id, x])),
    shovelEnchants: new Map(dataset.shovelEnchants.map((x) => [x.id, x])),
    trinkets: new Map(dataset.trinkets.map((x) => [x.id, x])),
    mutations: new Map(dataset.equipmentMutations.map((x) => [x.id, x])),
    equipment: new Map(dataset.equipment.map((x) => [x.id, x])),
    museumOres: new Map(dataset.museumOres.map((x) => [x.id, x])),
    museumModifiers: new Map(dataset.museumModifiers.map((x) => [x.id, x])),
    runes: new Map(dataset.runes.map((x) => [x.id, x])),
    potions: new Map(dataset.potions.map((x) => [x.id, x])),
    totems: new Map(dataset.totems.map((x) => [x.id, x])),
    permanentBuffs: new Map(dataset.permanentBuffs.map((x) => [x.id, x])),
  };
  datasetIndexCache.set(dataset, idx);
  return idx;
}

/**
 * Full Golden Rule Stat Engine (`Settings → Stats` faithful reproduction):
 *   Total = (Base + Flats) × (1 + Σ Boosts) × EventMultiplier (Luck only)
 */
export function evaluateLoadout(
  loadout: BuildLoadout,
  buffs: BuffConfig,
  dataset: MirahezeDataset
): {
  stats: Record<CoreStatKey, StatBreakdownLine>;
  derived: DerivedGameplayMetrics;
} {
  const idx = getDatasetIndex(dataset);
  const pan = idx.pans.get(loadout.panId) ?? dataset.pans[0];
  const shovel = idx.shovels.get(loadout.shovelId) ?? dataset.shovels[0];
  const panEnchant = loadout.panEnchantId
    ? idx.panEnchants.get(loadout.panEnchantId)
    : undefined;
  const shovelEnchant = loadout.shovelEnchantId
    ? idx.shovelEnchants.get(loadout.shovelEnchantId)
    : undefined;
  const trinket =
    buffs.includeTrinket && loadout.trinketId
      ? idx.trinkets.get(loadout.trinketId)
      : undefined;

  const panStats = computeEnchantedPanStats(pan, panEnchant);
  const shovelDigStr = shovel.dig_strength;
  const shovelDigSpd = shovel.dig_speed;
  const totalToughness = shovel.toughness + (shovelEnchant?.flatToughness ?? 0);

  const jewVec = new Float64Array(9);
  let totalWalkspeed = 0;
  let totalJumpPower = 0;
  let totalInventorySize = 0;
  let cashCost =
    (pan.currency === "cash" ? pan.price : 0) +
    (shovel.currency === "cash" ? shovel.price : 0);

  const addEquip = (itemId: string | null, mutId: string) => {
    if (!itemId) return;
    const item = idx.equipment.get(itemId);
    if (!item) return;
    if (item.currency === "cash") cashCost += item.price;
    const mut = idx.mutations.get(mutId);
    const mult = mut?.universalMultiplier ?? 1;

    const st = item.stats;
    for (let i = 0; i < 9; i++) {
      const range = st[ALL_CORE_STATS[i]];
      if (range) jewVec[i] += r2(resolveStatRange(range, loadout.qualityTier) * mult);
    }
    if (st.inventory_size) {
      totalInventorySize += r2(
        resolveStatRange(st.inventory_size, loadout.qualityTier) * mult
      );
    }
    if (st.walkspeed) {
      totalWalkspeed += r2(
        resolveStatRange(st.walkspeed, loadout.qualityTier) * mult
      );
    }
    if (st.jump_power) {
      totalJumpPower += r2(
        resolveStatRange(st.jump_power, loadout.qualityTier) * mult
      );
    }
    if (buffs.isNightTime && item.nightLuck) {
      jewVec[0] += r2(resolveStatRange(item.nightLuck, loadout.qualityTier) * mult);
    }
    const bonuses = mut?.additiveBonuses;
    if (bonuses) {
      for (let i = 0; i < 9; i++) {
        const b = bonuses[ALL_CORE_STATS[i]];
        if (b) jewVec[i] += b;
      }
    }
  };

  addEquip(loadout.necklaceId, loadout.necklaceMutationId);
  addEquip(loadout.charmId, loadout.charmMutationId);
  for (let i = 0; i < loadout.rings.length; i++) {
    const r = loadout.rings[i];
    addEquip(r.itemId, r.mutationId);
  }

  // Flats vector
  const flats = new Float64Array(9);
  if (buffs.includePermanentBuffs) {
    if (buffs.questFlatLuck > 0) flats[0] += buffs.questFlatLuck;
    for (let j = 0; j < buffs.permanentBuffIds.length; j++) {
      const pb = idx.permanentBuffs.get(buffs.permanentBuffIds[j]);
      if (!pb || pb.isMvp) continue;
      for (let i = 0; i < 9; i++) {
        const v = pb.flatStats[ALL_CORE_STATS[i]];
        if (v) flats[i] += v;
      }
    }
  }

  if (buffs.includeTemporaryBuffs) {
    for (let j = 0; j < buffs.potionIds.length; j++) {
      const pot = idx.potions.get(buffs.potionIds[j]);
      if (!pot) continue;
      for (let i = 0; i < 9; i++) {
        const v = pot.flatStats[ALL_CORE_STATS[i]];
        if (v) flats[i] += v;
      }
      if (pot.flatStats.inventory_size) totalInventorySize += pot.flatStats.inventory_size;
      if (pot.flatStats.walkspeed) totalWalkspeed += pot.flatStats.walkspeed;
      if (pot.flatStats.jump_power) totalJumpPower += pot.flatStats.jump_power;
    }
    for (let j = 0; j < buffs.totemIds.length; j++) {
      const tot = idx.totems.get(buffs.totemIds[j]);
      if (!tot?.flatStats) continue;
      for (let i = 0; i < 9; i++) {
        const v = tot.flatStats[ALL_CORE_STATS[i]];
        if (v) flats[i] += v;
      }
    }
  }

  if (trinket?.flatLuckEstimate) {
    flats[0] += trinket.flatLuckEstimate;
  }

  // Boost vectors
  const museumBoosts = new Float64Array(9);
  const runeTrinketBoosts = new Float64Array(9);
  const otherBuffBoosts = new Float64Array(9);

  for (let i = 0; i < 9; i++) {
    const stat = ALL_CORE_STATS[i];
    if (pan.passiveBoosts[stat]) otherBuffBoosts[i] += pan.passiveBoosts[stat]!;
    if (shovel.passiveBoosts[stat]) otherBuffBoosts[i] += shovel.passiveBoosts[stat]!;
    if (shovelEnchant?.conditionalBoosts?.[stat]) {
      otherBuffBoosts[i] += shovelEnchant.conditionalBoosts[stat]!;
    }
  }

  if (buffs.includeMuseum) {
    for (let j = 0; j < loadout.museumSlots.length; j++) {
      const slot = loadout.museumSlots[j];
      const ore = idx.museumOres.get(slot.oreId);
      const mod = idx.museumModifiers.get(slot.modifierId);
      const wScale = slot.meetsWeightGate ? 1 : 0.5;
      if (ore) {
        for (let i = 0; i < 9; i++) {
          const val = ore.boosts[ALL_CORE_STATS[i]];
          if (val) museumBoosts[i] += val * wScale;
        }
        if (ore.boosts.walkspeed) totalWalkspeed += ore.boosts.walkspeed * 10 * wScale;
      }
      if (mod && mod.stats.length > 0) {
        const riderVal = (dataset.museumRarityRiders[slot.rarity] ?? 0) * mod.riderStrength;
        for (let k = 0; k < mod.stats.length; k++) {
          const sk = mod.stats[k];
          if (sk in CORE_STAT_INDEX) {
            museumBoosts[CORE_STAT_INDEX[sk as CoreStatKey]] += riderVal;
          }
        }
      }
    }
  }

  let hasEqualizer = false;
  let purityActive = false;
  if (buffs.includeRunes) {
    const maxRunes = Math.min(buffs.runeSlots, loadout.runeIds.length);
    for (let j = 0; j < maxRunes; j++) {
      const r = idx.runes.get(loadout.runeIds[j]);
      if (!r) continue;
      if (r.flatStats.walkspeed) totalWalkspeed += r.flatStats.walkspeed;
      if (r.flatStats.jump_power) totalJumpPower += r.flatStats.jump_power;
    }
    for (let j = 0; j < maxRunes; j++) {
      const r = idx.runes.get(loadout.runeIds[j]);
      if (!r) continue;
      if (r.condition === "night" && !buffs.isNightTime) continue;
      if (r.condition === "sunlight" && !buffs.isSunlight) continue;
      if (r.condition === "alone" && !buffs.isAlone) continue;
      if (r.condition === "mastered_region" && buffs.locationMasteryPct <= 0) continue;
      if (r.disablesModifiers) purityActive = true;
      if (r.equalizesSpeed) hasEqualizer = true;
      for (let i = 0; i < 9; i++) {
        const b = r.boosts[ALL_CORE_STATS[i]];
        if (b) runeTrinketBoosts[i] += b;
      }
      if (r.walkspeedToSpeedPct) {
        const bonus = (totalWalkspeed * r.walkspeedToSpeedPct) / 100;
        runeTrinketBoosts[3] += bonus;
        runeTrinketBoosts[5] += bonus;
      }
      if (r.jumpToModBoostPct) {
        runeTrinketBoosts[8] += (totalJumpPower * r.jumpToModBoostPct) / 100;
      }
    }
  }

  if (trinket?.boosts) {
    for (let i = 0; i < 9; i++) {
      const b = trinket.boosts[ALL_CORE_STATS[i]];
      if (b) runeTrinketBoosts[i] += b;
    }
  }

  if (buffs.includePermanentBuffs) {
    if (buffs.locationMasteryPct > 0) {
      otherBuffBoosts[0] += buffs.locationMasteryPct / 100;
    }
    for (let j = 0; j < buffs.permanentBuffIds.length; j++) {
      const pb = idx.permanentBuffs.get(buffs.permanentBuffIds[j]);
      if (!pb || pb.isMvp) continue;
      for (let i = 0; i < 9; i++) {
        const b = pb.boosts[ALL_CORE_STATS[i]];
        if (b) otherBuffBoosts[i] += b;
      }
    }
    if (buffs.mvpId) {
      const mvp = idx.permanentBuffs.get(buffs.mvpId);
      if (mvp) {
        for (let i = 0; i < 9; i++) {
          const b = mvp.boosts[ALL_CORE_STATS[i]];
          if (b) otherBuffBoosts[i] += b;
        }
      }
    }
  }

  if (buffs.includeTemporaryBuffs) {
    const totemMult =
      1 + ((pan.totemResonancePct ?? 0) + (shovel.totemResonancePct ?? 0)) / 100;

    for (let j = 0; j < buffs.potionIds.length; j++) {
      const pot = idx.potions.get(buffs.potionIds[j]);
      if (!pot) continue;
      for (let i = 0; i < 9; i++) {
        const b = pot.boosts[ALL_CORE_STATS[i]];
        if (b) otherBuffBoosts[i] += b;
      }
    }

    for (let j = 0; j < buffs.totemIds.length; j++) {
      const tot = idx.totems.get(buffs.totemIds[j]);
      if (!tot) continue;
      for (let i = 0; i < 9; i++) {
        const b = tot.boosts[ALL_CORE_STATS[i]];
        if (b) otherBuffBoosts[i] += b * totemMult;
      }
      if (tot.perNearbyPlayerLuck) {
        const players = Math.min(20, Math.max(1, buffs.friendshipPlayers));
        otherBuffBoosts[0] += (0.2 + players * tot.perNearbyPlayerLuck) * totemMult;
      }
    }

    otherBuffBoosts[0] += Math.min(0.5, Math.max(0, buffs.friendsOnline) * 0.1);

    if (buffs.xpCookieActive) {
      for (let i = 0; i < 9; i++) otherBuffBoosts[i] += 1;
    }
  }

  const stats = {} as Record<CoreStatKey, StatBreakdownLine>;

  for (let i = 0; i < 9; i++) {
    const stat = ALL_CORE_STATS[i];
    const panVal = panStats[stat] ?? 0;
    const shvVal = i === 2 ? shovelDigStr : i === 3 ? shovelDigSpd : 0;
    const jewVal = jewVec[i];
    const base = r2(panVal + shvVal + jewVal);
    const flatVal = r2(flats[i]);
    const totalBoostDecimal = r4(
      museumBoosts[i] + runeTrinketBoosts[i] + otherBuffBoosts[i]
    );

    let eventMultiplier = 1;
    if (i === 0) {
      if (buffs.includeTemporaryBuffs) {
        if (buffs.meteorShowerActive) eventMultiplier *= 2;
        if (buffs.weatherEventActive) eventMultiplier *= 1.5;
      }
      if (trinket?.avgLuckMultiplier) eventMultiplier *= trinket.avgLuckMultiplier;
    }

    const total = Math.max(
      0,
      r2((base + flatVal) * Math.max(0.05, 1 + totalBoostDecimal) * eventMultiplier)
    );

    stats[stat] = {
      stat,
      base,
      flats: flatVal,
      boostsDecimal: totalBoostDecimal,
      eventMultiplier: r2(eventMultiplier),
      total,
      sources: {
        panAndEnchant: r2(panVal),
        shovel: r2(shvVal),
        jewelry: r2(jewVal),
        museumBoostPct: r1(museumBoosts[i] * 100),
        runesAndTrinketBoostPct: r1(runeTrinketBoosts[i] * 100),
        buffsBoostPct: r1(otherBuffBoosts[i] * 100),
        flatsTotal: flatVal,
      },
    };
  }

  if (hasEqualizer) {
    const avg = r2((stats.dig_speed.total + stats.shake_speed.total) * 0.5);
    stats.dig_speed.total = avg;
    stats.shake_speed.total = avg;
  }

  const effectiveDigStr = Math.max(
    1,
    stats.dig_strength.total * (shovelEnchant?.digStrengthCritMult ?? 1)
  );
  const digCapacityPerDig = 1.5 * effectiveDigStr;
  const rawDigRatio = stats.capacity.total / digCapacityPerDig;
  const digsPerPan = Math.max(1, Math.ceil(rawDigRatio));
  const digCliffUtilizationPct = r1(
    ((rawDigRatio - Math.floor(rawDigRatio)) || 1) * 100
  );
  const capacityUntilNextDig = Math.max(
    0,
    Math.round(digsPerPan * digCapacityPerDig - stats.capacity.total)
  );

  const digSecondsPerDig = r3(
    143.9 * Math.pow(Math.max(10, stats.dig_speed.total), -0.93)
  );
  const avgOresPerPan = r1(
    Math.sqrt(Math.max(1, stats.capacity.total)) *
      1.08 *
      (buffs.includeTemporaryBuffs && buffs.volcanicEruptionActive ? 1.5 : 1)
  );

  const weightMultiplier = r2(
    (1 + stats.size_boost.total / 100) *
      (buffs.includeTemporaryBuffs && buffs.solarMagnifierActive ? 1.5 : 1) *
      (buffs.includeTemporaryBuffs && buffs.volcanicEruptionActive ? 1.5 : 1)
  );

  const sellMultiplier = r2(1 + stats.sell_boost.total / 100);

  const effectiveModifierBoostJob1 = purityActive
    ? 0
    : r1(
        stats.modifier_boost.total *
          (buffs.includeTemporaryBuffs && buffs.solarMagnifierActive ? 2 : 1)
      );

  const effectiveModifierBoostJob2 = purityActive
    ? 0
    : r1(
        stats.modifier_boost.total *
          (buffs.includeTemporaryBuffs && buffs.modifierSurgeActive ? 2 : 1)
      );

  const modifiedOreFractionPct = purityActive
    ? 0
    : r1(
        Math.min(99.4, 99.4 * (1 - Math.exp(-effectiveModifierBoostJob1 / 420)))
      );

  const modifierLuckScore = purityActive
    ? 0
    : r1(Math.min(50, stats.luck.total / 1000) + effectiveModifierBoostJob2 / 10);

  const ss = stats.shake_speed.total;
  const shakeSpeedZone: DerivedGameplayMetrics["shakeSpeedZone"] =
    ss > 1000 && ss <= 1700
      ? "deadzone_slow"
      : (ss >= 380 && ss <= 440) ||
          (ss >= 590 && ss <= 670) ||
          (ss >= 880 && ss <= 970)
        ? "optimal"
        : "normal";

  return {
    stats,
    derived: {
      digsPerPan,
      digCliffUtilizationPct,
      capacityUntilNextDig,
      digSecondsPerDig,
      avgOresPerPan,
      weightMultiplier,
      sellMultiplier,
      effectiveModifierBoostJob1,
      effectiveModifierBoostJob2,
      modifiedOreFractionPct,
      modifierLuckScore,
      shakeSpeedZone,
      totalInventorySize: Math.round(totalInventorySize),
      totalToughness,
      totalWalkspeed: r1(totalWalkspeed),
      totalJumpPower: r1(totalJumpPower),
      estimatedCashCost: cashCost,
    },
  };
}
