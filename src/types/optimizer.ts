export type Locale = "en" | "id";

export type ProgressionAreaId =
  | "rubble-creek"
  | "fortune-river"
  | "crystal-caverns"
  | "caldera-park"
  | "magma-furnace"
  | "snowy-mountains"
  | "overgrown-caves"
  | "swamp-marsh"
  | "meteor-valley"
  | "sunscorched-desert"
  | "the-void";

export type RarityTier =
  | "common"
  | "uncommon"
  | "rare"
  | "epic"
  | "legendary"
  | "mythic"
  | "exotic";

/**
 * The 9 primary optimizable stats in Prospecting! (from Miraheze Stat Systems Guide)
 * plus utility stats (inventory_size, toughness, walkspeed, jump_power).
 */
export type CoreStatKey =
  | "luck"
  | "capacity"
  | "dig_strength"
  | "dig_speed"
  | "shake_strength"
  | "shake_speed"
  | "size_boost"
  | "sell_boost"
  | "modifier_boost";

export type ExtraStatKey =
  | "inventory_size"
  | "toughness"
  | "walkspeed"
  | "jump_power";

export type AllStatKey = CoreStatKey | ExtraStatKey;

export type StatMap = Partial<Record<AllStatKey, number>>;

export interface StatRange {
  min: number;
  max5: number;
  max6: number;
  isPercent?: boolean;
  isEstimated6?: boolean;
}

export type QualityTier = "min" | "avg" | "max5" | "max6";

export interface PanData {
  id: string;
  name: string;
  description: string;
  color: string;
  price: number;
  currency: "cash" | "candy" | "ornament" | "heart_crystal" | "other";
  luck: number;
  capacity: number;
  shake_strength: number;
  shake_speed: number; // Normalized to settings panel scale (e.g. 1.25 -> 125)
  passiveText: string;
  passiveStats: StatMap; // Base passive stats (e.g. Size Boost, Modifier Boost, Sell Boost)
  passiveBoosts: Partial<Record<CoreStatKey, number>>; // Additive decimal boosts (e.g. Nebula 1.1x Luck -> +0.10)
  totemResonancePct?: number; // e.g. Nebula Pan increased totem buffs
  location: string;
  areaIds?: ProgressionAreaId[];
  isLimited: boolean;
  wikiUrl: string;
}

export interface ShovelData {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: "cash" | "candy" | "ornament" | "heart_crystal" | "other";
  dig_strength: number;
  dig_speed: number; // Normalized to panel scale (e.g. 1.0 -> 100)
  toughness: number;
  passiveText: string;
  passiveBoosts: Partial<Record<CoreStatKey, number>>; // e.g. Starcrusher +0.10 luck
  totemResonancePct?: number; // Starcrusher +25% buffs from Totems
  location: string;
  areaIds?: ProgressionAreaId[];
  isLimited: boolean;
  wikiUrl: string;
}

export interface EquipmentData {
  id: string;
  name: string;
  description: string;
  color: string;
  rarity: RarityTier;
  slot: "ring" | "necklace" | "charm";
  price: number;
  currency: "cash" | "candy" | "ornament" | "heart_crystal" | "other";
  recipeText: string;
  catalyst?: string;
  requiresBlueprint: boolean;
  blueprintAreaId?: ProgressionAreaId;
  blueprintGuide?: string;
  requiredIngredientAreas?: ProgressionAreaId[][];
  ingredientSources?: { name: string; locations: string[] }[];
  minAreaId?: ProgressionAreaId;
  isLimited: boolean;
  maxCopies: number; // 1 for "ONLY ONE CAN BE WORN" rings (Ring of the Stars, Ring of Ra); 8 otherwise
  stats: Partial<Record<AllStatKey, StatRange>>;
  nightLuck?: StatRange; // e.g. Dullahan's Curse Night Luck
  statusTimerReductionPct?: number; // e.g. Santa's Bag
  wikiUrl: string;
}

export interface PanEnchantData {
  id: string;
  name: string;
  effectsText: string;
  /** Multiplicative factors applied ONLY to the Pan's own stat line (e.g. 1.3 for Starstruck Luck) */
  panMult: Partial<Record<CoreStatKey, number>>;
  /** Flat additions applied to the Pan's Base stat line (e.g. +75 Luck, +50 Sell Boost) */
  panFlat: Partial<Record<CoreStatKey, number>>;
  auroriteChance: string;
  aetheriteChance: string;
  aetheriumChance: string;
  bookAvailable: boolean;
  wikiUrl: string;
}

export interface ShovelEnchantData {
  id: string;
  name: string;
  effectsText: string;
  aetheriteChance: string;
  aetheriumChance: string;
  seedOfLightLocked: boolean;
  /** Modeled stat contributions where directly quantifiable */
  flatToughness?: number;
  conditionalBoosts?: Partial<Record<CoreStatKey, number>>; // e.g. Rhythmic up to +0.3x Luck, Non Euclidean up to +1.0x Cap
  digStrengthCritMult?: number; // Overdrive 60% 2x -> 1.6x avg
  mythicExoticDupChance?: number; // Mythical 10%
  wikiUrl: string;
}

export interface EquipmentMutationData {
  id: string;
  name: string;
  universalMultiplier: number; // e.g. Prismatic = 1.6, Sunforged = 1.5
  additiveBonuses: StatMap; // e.g. Sunforged: +300 Luck, +30 Sell Boost
  isLimited: boolean;
  notes: string;
  obtainmentGuide?: string;
  wikiUrl: string;
}

export interface MuseumOreData {
  id: string;
  name: string;
  rarity: RarityTier;
  minWeightKg: number;
  /** Additive decimal boosts (e.g. 0.48 means +48% -> +0.48 to the stat's Boosts pile) */
  boosts: Partial<Record<AllStatKey, number>>;
  areaIds?: ProgressionAreaId[];
  locations?: string[];
  valuePerKg?: number;
  description?: string;
  isLimited: boolean;
  wikiUrl: string;
}

export interface MuseumModifierData {
  id: string;
  name: string;
  color: string;
  /** Which stats receive the rarity-scaled rider */
  stats: AllStatKey[];
  /** Multiplier on top of rarity base rider (1 for standard, 2 for Treasured & Entombed) */
  riderStrength: number;
  chanceText: string;
  obtainmentGuide?: string;
  isLimited: boolean;
  isSpecialSource: boolean; // Treasure chest / Geode / Void / Tomb / Admin
  sellMultiplier?: number;
  wikiUrl: string;
}

export interface RuneData {
  id: string;
  name: string;
  color: string;
  description: string;
  location: string;
  areaIds?: ProgressionAreaId[];
  /** Additive decimal boosts */
  boosts: Partial<Record<CoreStatKey, number>>;
  flatStats: StatMap;
  condition?: "night" | "sunlight" | "alone" | "mastered_region" | "always" | "utility";
  disablesModifiers?: boolean; // Purity rune (+1.0x Luck, disables modifiers)
  walkspeedToSpeedPct?: number; // Summit Seeker: +5% dig & shake speed per +1 bonus walkspeed
  jumpToModBoostPct?: number; // Bunny: +5% mod boost per +1 bonus jump power
  equalizesSpeed?: boolean; // Equalizer rune
  digCritAvgMult?: number; // Critical I / II (20% 2x -> +20%)
  wikiUrl: string;
}

export interface TrinketData {
  id: string;
  name: string;
  color: string;
  perkText: string;
  obtainment: string;
  location: string;
  areaIds?: ProgressionAreaId[];
  isLimited: boolean;
  /** Quantifiable buff when active */
  boosts?: Partial<Record<CoreStatKey, number>>; // e.g. Nomad's Compass up to +0.90 Luck, Embalmer's Salt up to +1.00 Sell
  avgLuckMultiplier?: number; // Senet Die average
  flatLuckEstimate?: number; // Beach Umbrella / Mass Reactor conditional
  wikiUrl: string;
}

export interface PotionData {
  id: string;
  name: string;
  vendor: string;
  costText: string;
  priceCash?: number;
  priceShards?: number;
  durationMinutes: number;
  effectText: string;
  /** Flat additions (Golden Rule: added to Base before multiplying by Boosts) */
  flatStats: StatMap;
  /** Additive decimal boosts (e.g. +100% Sell Boost -> +1.00) */
  boosts: Partial<Record<CoreStatKey, number>>;
  wikiUrl: string;
}

export interface TotemData {
  id: string;
  name: string;
  costText: string;
  description: string;
  boosts: Partial<Record<CoreStatKey, number>>;
  flatStats?: StatMap; // Luminant Totem gives +50 base Shake/Dig speed
  perNearbyPlayerLuck?: number; // Friendship Totem
}

export interface PermanentBuffData {
  id: string;
  name: string;
  source: string;
  areaIds?: ProgressionAreaId[];
  description: string;
  flatStats: StatMap;
  boosts: Partial<Record<CoreStatKey, number>>;
  isMvp?: boolean;
}

export interface MirahezeDataset {
  syncedAt: string;
  sourceUrl: string;
  pagesCount: number;
  pans: PanData[];
  shovels: ShovelData[];
  equipment: EquipmentData[];
  panEnchants: PanEnchantData[];
  shovelEnchants: ShovelEnchantData[];
  equipmentMutations: EquipmentMutationData[];
  museumOres: MuseumOreData[];
  museumModifiers: MuseumModifierData[];
  museumRarityRiders: Record<RarityTier, number>;
  museumSlotTiers: {
    free: Record<RarityTier, number>;
    freeAndCash: Record<RarityTier, number>;
    full: Record<RarityTier, number>;
  };
  runes: RuneData[];
  trinkets: TrinketData[];
  potions: PotionData[];
  totems: TotemData[];
  permanentBuffs: PermanentBuffData[];
}

export interface MirahezeOverrides {
  notes?: string;
  pans?: Partial<PanData>[];
  shovels?: Partial<ShovelData>[];
  equipment?: Partial<EquipmentData>[];
  equipmentMutations?: Partial<EquipmentMutationData>[];
  museumOres?: Partial<MuseumOreData>[];
}

// ============================================================================
// LOADOUT & OPTIMIZER CONFIGURATION TYPES
// ============================================================================

export interface MuseumSlotSelection {
  rarity: RarityTier;
  oreId: string;
  modifierId: string;
  meetsWeightGate: boolean; // default true = 100% max bonus
}

export interface BuffConfig {
  includeMuseum: boolean;
  museumTier: "free" | "freeAndCash" | "full";
  includeRunes: boolean;
  runeSlots: number; // 1..5 (Level 1/10/20/30/40)
  includeTrinket: boolean;
  includePermanentBuffs: boolean;
  permanentBuffIds: string[];
  mvpId: string | null; // only 1 MVP active per week
  locationMasteryPct: number; // 0, 15, 20, or 25 (% additive luck)
  questFlatLuck: number; // customizable lifetime quest flat luck
  includeTemporaryBuffs: boolean;
  potionIds: string[];
  totemIds: string[];
  friendshipPlayers: number; // nearby players for Friendship Totem (1..20)
  xpCookieActive: boolean; // +1.00 to most boost piles!
  friendsOnline: number; // 0..5 (+0.10x each, max +0.50x)
  meteorShowerActive: boolean; // true final x2 Luck
  weatherEventActive: boolean; // Nimue's Blessing / Blizzard / Swamp Fog / Starfall = true final x1.5 Luck
  solarMagnifierActive: boolean; // ore size x1.5, effective MB x2 (14a)
  volcanicEruptionActive: boolean; // ore size x1.5, ores/pan x1.5
  modifierSurgeActive: boolean; // effective MB x2 (14b)
  isNightTime: boolean; // activates Abyssal rune & Dullahan's Curse Night Luck
  isSunlight: boolean; // activates Sunblessed rune
  isAlone: boolean; // activates Solitude rune
  allowPurityRune: boolean; // warning: Purity gives +1.0x Luck but disables ALL ore modifiers!
}

export interface BuildLoadout {
  panId: string;
  panEnchantId: string | null;
  trinketId: string | null;
  shovelId: string;
  shovelEnchantId: string | null;
  necklaceId: string | null;
  necklaceMutationId: string;
  charmId: string | null;
  charmMutationId: string;
  rings: { itemId: string; mutationId: string }[];
  qualityTier: QualityTier;
  runeIds: string[];
  museumSlots: MuseumSlotSelection[];
}

export interface PinnedSlots {
  panId?: string;
  panEnchantId?: string;
  trinketId?: string;
  shovelId?: string;
  shovelEnchantId?: string;
  necklaceId?: string;
  charmId?: string;
  ringIds?: (string | null)[];
  runeIds?: string[];
}

export type OptimizerMode = "single" | "threshold" | "autofill";

export interface StatThreshold {
  stat: CoreStatKey | "toughness" | "inventory_size";
  minValue: number;
}

export interface OptimizerRequest {
  mode: OptimizerMode;
  primaryStat: CoreStatKey;
  /** Target stats to maximize equally (1 or more, no percentages). Falls back to [primaryStat]. */
  targetStats?: CoreStatKey[];
  /** Threshold constraints (e.g. Size Boost >= 500, Toughness >= 10) */
  thresholds: StatThreshold[];
  ringSlots: number; // 1..8
  allowDuplicateRings: boolean;
  qualityTier: QualityTier;
  includeMutations: boolean;
  allowedMutationIds: string[]; // empty = all non-limited (or all if includeLimited)
  includeLimited: boolean;
  maxBudgetCash: number | null; // null = unlimited
  minToughness: number;
  ownedOnlyMode: boolean;
  ownedItemIds: string[];
  /** Unlocked progression areas; empty/undefined = All Areas (Endgame) */
  unlockedAreas?: ProgressionAreaId[];
  /** Enforce area-gated game systems (Pan Enchant, Shovel Enchant, 6★ Magma Forge, Frozen Peak Mutations) */
  enforceAreaSystems?: boolean;
  pinned: PinnedSlots;
  buffs: BuffConfig;
}

export interface StatBreakdownLine {
  stat: CoreStatKey;
  base: number; // In parentheses on Settings -> Stats
  flats: number; // Potions / Quest flat points
  boostsDecimal: number; // Sum of all additive decimal boosts
  eventMultiplier: number; // Only > 1 for Luck (Meteor x2, Weather x1.5)
  total: number; // Live panel total
  sources: {
    panAndEnchant: number;
    shovel: number;
    jewelry: number;
    museumBoostPct: number;
    runesAndTrinketBoostPct: number;
    buffsBoostPct: number;
    flatsTotal: number;
  };
}

export interface DerivedGameplayMetrics {
  digsPerPan: number;
  digCliffUtilizationPct: number; // How close to crossing next dig cliff (e.g. 98% = danger!)
  capacityUntilNextDig: number;
  digSecondsPerDig: number; // 143.9 * digSpeed^(-0.93)
  avgOresPerPan: number; // sqrt(capacity) * 1.08 (* 1.5 eruption)
  weightMultiplier: number; // 1 + sizeBoost/100 (* 1.5 magnifier/eruption)
  sellMultiplier: number; // 1 + sellBoost/100
  effectiveModifierBoostJob1: number; // panel MB * (2 if solar mag)
  effectiveModifierBoostJob2: number; // panel MB * (2 if mod surge)
  modifiedOreFractionPct: number; // caps near 99.4% at ~1900 effective MB
  modifierLuckScore: number; // min(50, luck/1000) + effectiveMB/10
  shakeSpeedZone: "optimal" | "deadzone_slow" | "normal";
  totalInventorySize: number;
  totalToughness: number;
  totalWalkspeed: number;
  totalJumpPower: number;
  estimatedCashCost: number;
}

export interface EvaluatedBuild {
  loadout: BuildLoadout;
  stats: Record<CoreStatKey, StatBreakdownLine>;
  derived: DerivedGameplayMetrics;
  objectiveScore: number;
  meetsAllThresholds: boolean;
  label: string;
  tag: "best_overall" | "no_limited" | "budget_efficient" | "balanced_variant" | "custom_alt";
  strategySummary: { en: string; id: string };
}

export interface SavedBuildPreset {
  id: string;
  name: string;
  createdAt: string;
  loadout: BuildLoadout;
  buffs: BuffConfig;
}
