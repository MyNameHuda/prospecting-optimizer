import rawSynced from "@/data/miraheze-synced.json";
import rawOverrides from "@/data/miraheze-overrides.json";
import type {
  MirahezeDataset,
  MirahezeOverrides,
} from "@/types/optimizer";

function mergeById<T extends { id: string }>(
  baseList: T[],
  overrideList?: Partial<T>[]
): T[] {
  if (!overrideList || overrideList.length === 0) return baseList;
  const overrideMap = new Map<string, Partial<T>>();
  for (const item of overrideList) {
    if (item.id) overrideMap.set(item.id, item);
  }
  return baseList.map((entry) => {
    const patch = overrideMap.get(entry.id);
    if (!patch) return entry;
    return {
      ...entry,
      ...patch,
      ...("stats" in entry && "stats" in patch && patch.stats
        ? {
            stats: {
              ...(entry as Record<string, unknown>).stats as Record<string, unknown>,
              ...(patch as Record<string, unknown>).stats as Record<string, unknown>,
            },
          }
        : {}),
    };
  });
}

let cachedDataset: MirahezeDataset | null = null;

/**
 * Loads the live-synced Miraheze dataset merged with Option 3 Admin Overrides.
 */
export function getMirahezeDataset(): MirahezeDataset {
  if (cachedDataset) return cachedDataset;
  const synced = rawSynced as unknown as MirahezeDataset;
  const overrides = rawOverrides as unknown as MirahezeOverrides;

  cachedDataset = {
    ...synced,
    pans: mergeById(synced.pans, overrides.pans),
    shovels: mergeById(synced.shovels, overrides.shovels),
    equipment: mergeById(synced.equipment, overrides.equipment),
    equipmentMutations: mergeById(
      synced.equipmentMutations,
      overrides.equipmentMutations
    ),
    museumOres: mergeById(synced.museumOres, overrides.museumOres),
  };

  return cachedDataset;
}

export const CORE_STATS = [
  "luck",
  "capacity",
  "dig_strength",
  "dig_speed",
  "shake_strength",
  "shake_speed",
  "size_boost",
  "sell_boost",
  "modifier_boost",
] as const;

export const RARITY_LIST = [
  "common",
  "uncommon",
  "rare",
  "epic",
  "legendary",
  "mythic",
  "exotic",
] as const;
