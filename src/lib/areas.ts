import type {
  EquipmentData,
  MuseumOreData,
  PanData,
  PermanentBuffData,
  ProgressionAreaId,
  RuneData,
  ShovelData,
  TrinketData,
} from "@/types/optimizer";

export interface ProgressionAreaMeta {
  id: ProgressionAreaId;
  stage: number; // 1..10 main linear progression, 11 for The Void
  isSpecial?: boolean;
  name: { en: string; id: string };
  shortName: { en: string; id: string };
  subLocations: string[];
  unlockReq: { en: string; id: string };
  toughnessRange: string;
  recommendedLuck?: string;
  systemUnlocks: { en: string[]; id: string[] };
}

/**
 * Canonical Prospecting! progression order sourced directly from
 * https://prospecting.miraheze.org/wiki/Progression & /wiki/Locations
 */
export const ALL_PROGRESSION_AREAS: ProgressionAreaMeta[] = [
  {
    id: "rubble-creek",
    stage: 1,
    name: { en: "1. Rubble Creek", id: "1. Rubble Creek" },
    shortName: { en: "Rubble Creek", id: "Rubble Creek" },
    subLocations: ["Rubble Creek", "Rubble Creek Sands", "Rubble Creek Deposits"],
    unlockReq: { en: "Starter", id: "Pemula" },
    toughnessRange: "T1–T2",
    systemUnlocks: {
      en: ["Starter Pans & Shovels", "Basic Ring Crafting"],
      id: ["Pan & Shovel Awal", "Crafting Ring Dasar"],
    },
  },
  {
    id: "fortune-river",
    stage: 2,
    name: {
      en: "2. Fortune River & Sunset Beach",
      id: "2. Fortune River & Sunset Beach",
    },
    shortName: { en: "Fortune River", id: "Fortune River" },
    subLocations: ["Fortune River", "Sunset Beach", "Fortune River Delta"],
    unlockReq: { en: "Early Quest", id: "Quest Awal" },
    toughnessRange: "T3–T4",
    systemUnlocks: {
      en: ["Pan Enchants (Archaeologist)", "Delta Runes"],
      id: ["Pan Enchant (Archaeologist)", "Rune Delta"],
    },
  },
  {
    id: "crystal-caverns",
    stage: 3,
    name: { en: "3. Crystal Caverns", id: "3. Crystal Caverns" },
    shortName: { en: "Crystal Caverns", id: "Crystal Caverns" },
    subLocations: ["Crystal Caverns", "Crystal Cavern River", "Azuralite Oasis"],
    unlockReq: { en: "Level 15", id: "Level 15" },
    toughnessRange: "T4–T5",
    systemUnlocks: {
      en: ["Shovel Enchants (Botanist)", "Aurora & Divine Gear"],
      id: ["Shovel Enchant (Botanist)", "Gear Aurora & Divine"],
    },
  },
  {
    id: "caldera-park",
    stage: 4,
    name: {
      en: "4. Caldera Park & Ancient Ruins",
      id: "4. Caldera Park & Ancient Ruins",
    },
    shortName: { en: "Caldera Park", id: "Caldera Park" },
    subLocations: [
      "Caldera Park",
      "Volcanic Sands",
      "Volcanic Springs",
      "Windswept Beach",
      "Waterfall Temple",
      "Ancient Ruins",
    ],
    unlockReq: { en: "Level 20", id: "Level 20" },
    toughnessRange: "T4–T6",
    recommendedLuck: "200+",
    systemUnlocks: {
      en: ["Museum & Excavations", "Worldshaker & Fossilized Gear"],
      id: ["Museum & Ekskavasi", "Gear Worldshaker & Fossilized"],
    },
  },
  {
    id: "magma-furnace",
    stage: 5,
    name: {
      en: "5. Magma Furnace & Infernal Heart",
      id: "5. Magma Furnace & Infernal Heart",
    },
    shortName: { en: "Magma Furnace", id: "Magma Furnace" },
    subLocations: ["The Magma Furnace", "Infernal Heart", "Volcano"],
    unlockReq: { en: "Fire Protection Quest", id: "Quest Fire Protection" },
    toughnessRange: "T5–T6",
    systemUnlocks: {
      en: ["6★ Magma Forge", "Dragonflame Gear"],
      id: ["Magma Forge 6★", "Gear Dragonflame"],
    },
  },
  {
    id: "snowy-mountains",
    stage: 6,
    name: {
      en: "6. Snowy Mountains & Frozen Peak",
      id: "6. Snowy Mountains & Frozen Peak",
    },
    shortName: { en: "Frozen Peak", id: "Frozen Peak" },
    subLocations: [
      "Snowy Shores",
      "Frostbite River",
      "Frostbitten Path",
      "Frostbite Waterfall",
      "Frozen Peak",
    ],
    unlockReq: { en: "Icebreaker Quest", id: "Quest Icebreaker" },
    toughnessRange: "T5–T6",
    recommendedLuck: "1,000+",
    systemUnlocks: {
      en: ["Equipment Mutations (Frozen Peak)", "Frostbite & Icebreaker"],
      id: ["Equipment Mutations (Frozen Peak)", "Frostbite & Icebreaker"],
    },
  },
  {
    id: "overgrown-caves",
    stage: 7,
    name: {
      en: "7. Overgrown Caves & Abyssal Depth",
      id: "7. Overgrown Caves & Abyssal Depth",
    },
    shortName: { en: "Overgrown Caves", id: "Overgrown Caves" },
    subLocations: [
      "Overgrown Grotto",
      "Deeproot Spring",
      "Enchanted Ruins",
      "Abyssal Depth",
    ],
    unlockReq: { en: "Ice & Fire Quest", id: "Quest Ice & Fire" },
    toughnessRange: "T6–T8",
    recommendedLuck: "2,000+",
    systemUnlocks: {
      en: ["Lifetouched & Abyssal Gear", "Excalibur & Umbrite"],
      id: ["Gear Lifetouched & Abyssal", "Excalibur & Umbrite"],
    },
  },
  {
    id: "swamp-marsh",
    stage: 8,
    name: {
      en: "8. Rotwood Swamp & Fungal Marsh",
      id: "8. Rotwood Swamp & Fungal Marsh",
    },
    shortName: { en: "Fungal Marsh", id: "Fungal Marsh" },
    subLocations: ["Rotwood Swamp", "Fungal Marsh", "Timelocked Sanctuary"],
    unlockReq: { en: "Level 30 + Lifetouched", id: "Level 30 + Lifetouched" },
    toughnessRange: "T7–T9",
    recommendedLuck: "5,000+",
    systemUnlocks: {
      en: ["Blightflow & Venomspade", "Ring of Champions & Mass Reactor"],
      id: ["Blightflow & Venomspade", "Ring of Champions & Mass Reactor"],
    },
  },
  {
    id: "meteor-valley",
    stage: 9,
    name: {
      en: "9. Meteor Valley & Starfall River",
      id: "9. Meteor Valley & Starfall River",
    },
    shortName: { en: "Meteor Valley", id: "Meteor Valley" },
    subLocations: ["Meteor Falls", "Starfall River", "Astral Caverns"],
    unlockReq: { en: "Lost in Time Quest", id: "Quest Lost in Time" },
    toughnessRange: "T8–T10",
    recommendedLuck: "10,000+",
    systemUnlocks: {
      en: ["Nebula Pan & Starcrusher", "Ring of the Stars & Duplicator"],
      id: ["Nebula Pan & Starcrusher", "Ring of the Stars & Duplicator"],
    },
  },
  {
    id: "sunscorched-desert",
    stage: 10,
    name: {
      en: "10. Sunscorched Desert & Oasis",
      id: "10. Sunscorched Desert & Oasis",
    },
    shortName: { en: "Sunscorched Desert", id: "Sunscorched Desert" },
    subLocations: [
      "Sandstone Stream",
      "Mystic Floodplains",
      "Lifespring Oasis",
      "Pharaoh's Tomb",
    ],
    unlockReq: { en: "Endgame", id: "Endgame" },
    toughnessRange: "T10–T11",
    systemUnlocks: {
      en: ["Pharaoh's Gear", "Ring of Ra & Tomb Trinkets"],
      id: ["Gear Pharaoh's", "Ring of Ra & Trinket Makam"],
    },
  },
  {
    id: "the-void",
    stage: 11,
    isSpecial: true,
    name: { en: "★ The Void (Rift)", id: "★ The Void (Rift)" },
    shortName: { en: "The Void", id: "The Void" },
    subLocations: ["The Void"],
    unlockReq: { en: "Special Rift", id: "Rift Khusus" },
    toughnessRange: "Any",
    systemUnlocks: {
      en: ["Galactic Gear", "Vortex Ring & Singularity II"],
      id: ["Gear Galactic", "Vortex Ring & Singularity II"],
    },
  },
];

export const MAIN_PROGRESSION_AREAS = ALL_PROGRESSION_AREAS.filter(
  (a) => !a.isSpecial
);

export const ALL_AREA_IDS: ProgressionAreaId[] = ALL_PROGRESSION_AREAS.map(
  (a) => a.id
);

export const AREA_META_BY_ID: Record<ProgressionAreaId, ProgressionAreaMeta> =
  Object.fromEntries(
    ALL_PROGRESSION_AREAS.map((a) => [a.id, a])
  ) as Record<ProgressionAreaId, ProgressionAreaMeta>;

export function getAreasUpToStage(
  stage: number,
  includeVoid = false
): ProgressionAreaId[] {
  const list = MAIN_PROGRESSION_AREAS.filter((a) => a.stage <= stage).map(
    (a) => a.id
  );
  if (includeVoid) list.push("the-void");
  return list;
}

export function isAreaFilteringActive(
  unlockedAreas?: ProgressionAreaId[]
): boolean {
  if (!unlockedAreas || unlockedAreas.length === 0) return false;
  if (unlockedAreas.length >= ALL_AREA_IDS.length) {
    const set = new Set(unlockedAreas);
    if (ALL_AREA_IDS.every((id) => set.has(id))) return false;
  }
  return true;
}

export interface AreaSystemUnlocks {
  isRestricted: boolean;
  panEnchantsUnlocked: boolean;
  shovelEnchantsUnlocked: boolean;
  magmaForge6StarUnlocked: boolean;
  mutationsUnlocked: boolean;
}

export function getAreaSystemUnlocks(
  unlockedAreas?: ProgressionAreaId[],
  enforceAreaSystems = true
): AreaSystemUnlocks {
  const restricted = isAreaFilteringActive(unlockedAreas);
  if (!restricted || !enforceAreaSystems) {
    return {
      isRestricted: restricted,
      panEnchantsUnlocked: true,
      shovelEnchantsUnlocked: true,
      magmaForge6StarUnlocked: true,
      mutationsUnlocked: true,
    };
  }
  const set = new Set(unlockedAreas);
  return {
    isRestricted: true,
    panEnchantsUnlocked: set.has("fortune-river"),
    shovelEnchantsUnlocked: set.has("crystal-caverns"),
    magmaForge6StarUnlocked: set.has("magma-furnace"),
    mutationsUnlocked: set.has("snowy-mountains"),
  };
}

export function isPanUnlocked(
  pan: PanData,
  unlockedSet: Set<ProgressionAreaId> | null
): boolean {
  if (!unlockedSet) return true;
  if (!pan.areaIds || pan.areaIds.length === 0) return true; // Starter / event tools
  return pan.areaIds.some((a) => unlockedSet.has(a));
}

export function isShovelUnlocked(
  shovel: ShovelData,
  unlockedSet: Set<ProgressionAreaId> | null
): boolean {
  if (!unlockedSet) return true;
  if (!shovel.areaIds || shovel.areaIds.length === 0) return true; // Starter / event tools
  return shovel.areaIds.some((a) => unlockedSet.has(a));
}

export function isEquipmentUnlocked(
  eq: EquipmentData,
  unlockedSet: Set<ProgressionAreaId> | null
): boolean {
  if (!unlockedSet) return true;
  if (eq.blueprintAreaId && !unlockedSet.has(eq.blueprintAreaId)) return false;
  if (eq.requiredIngredientAreas && eq.requiredIngredientAreas.length > 0) {
    for (const ingredientOptions of eq.requiredIngredientAreas) {
      if (ingredientOptions.length === 0) continue;
      if (!ingredientOptions.some((a) => unlockedSet.has(a))) return false;
    }
  }
  return true;
}

export function isMuseumOreUnlocked(
  ore: MuseumOreData,
  unlockedSet: Set<ProgressionAreaId> | null
): boolean {
  if (!unlockedSet) return true;
  if (!ore.areaIds || ore.areaIds.length === 0) return ore.isLimited;
  return ore.areaIds.some((a) => unlockedSet.has(a));
}

export function isRuneUnlocked(
  rune: RuneData,
  unlockedSet: Set<ProgressionAreaId> | null
): boolean {
  if (!unlockedSet) return true;
  if (!rune.areaIds || rune.areaIds.length === 0) return true;
  return rune.areaIds.some((a) => unlockedSet.has(a));
}

export function isTrinketUnlocked(
  trinket: TrinketData,
  unlockedSet: Set<ProgressionAreaId> | null
): boolean {
  if (!unlockedSet) return true;
  if (!trinket.areaIds || trinket.areaIds.length === 0) return true;
  return trinket.areaIds.some((a) => unlockedSet.has(a));
}

export function isPermanentBuffUnlocked(
  buff: PermanentBuffData,
  unlockedSet: Set<ProgressionAreaId> | null
): boolean {
  if (!unlockedSet) return true;
  if (!buff.areaIds || buff.areaIds.length === 0) return true;
  return buff.areaIds.some((a) => unlockedSet.has(a));
}

/**
 * Checks whether a given unlockedAreas array exactly matches a clean linear stage 1..N (with or without The Void).
 * Returns `{ stage: 1..10, includeVoid: boolean } | null` if custom.
 */
export function detectLinearStage(
  unlockedAreas?: ProgressionAreaId[]
): { stage: number; includeVoid: boolean } | null {
  if (!isAreaFilteringActive(unlockedAreas)) {
    return { stage: 10, includeVoid: true };
  }
  const set = new Set(unlockedAreas);
  const includeVoid = set.has("the-void");
  const mainCount = set.size - (includeVoid ? 1 : 0);
  if (mainCount <= 0 || mainCount > 10) return null;
  for (let s = 1; s <= mainCount; s++) {
    const area = MAIN_PROGRESSION_AREAS[s - 1];
    if (!area || !set.has(area.id)) return null;
  }
  return { stage: mainCount, includeVoid };
}
