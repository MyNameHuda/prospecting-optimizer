import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  computeEnchantedPanStats,
  DEFAULT_BUFF_CONFIG,
  evaluateLoadout,
} from "../src/lib/stat-engine.ts";
import { generateTop5Builds } from "../src/lib/optimizer-engine.ts";
import { getAreasUpToStage } from "../src/lib/areas.ts";
import type { MirahezeDataset, OptimizerRequest } from "../src/types/optimizer.ts";

const dataset: MirahezeDataset = JSON.parse(
  fs.readFileSync(
    path.resolve(process.cwd(), "src/data/miraheze-synced.json"),
    "utf8"
  )
);

test("Miraheze Stat Systems Guide exact Pan Enchant math: Starstruck on Nebula Pan = 1,115 Luck", () => {
  const nebula = dataset.pans.find((p) => p.id === "nebula-pan")!;
  const starstruck = dataset.panEnchants.find((e) => e.id === "starstruck")!;
  const stats = computeEnchantedPanStats(nebula, starstruck);
  assert.equal(stats.luck, 1115);
  assert.equal(stats.sell_boost, 50);
  assert.equal(stats.size_boost, 53); // Nebula 33 + Starstruck 20
});

test("Miraheze Stat Systems Guide exact Museum math: Cosmic Singularium Exotic = +56% Capacity", () => {
  const loadout = {
    panId: "rusty-pan",
    panEnchantId: null,
    trinketId: null,
    shovelId: "rusty-shovel",
    shovelEnchantId: null,
    necklaceId: null,
    necklaceMutationId: "none",
    charmId: null,
    charmMutationId: "none",
    rings: [],
    qualityTier: "max6" as const,
    runeIds: [],
    museumSlots: [
      {
        rarity: "exotic" as const,
        oreId: "singularium",
        modifierId: "cosmic",
        meetsWeightGate: true,
      },
    ],
  };

  const buffs = {
    ...DEFAULT_BUFF_CONFIG,
    includeMuseum: true,
    includeRunes: false,
    includeTrinket: false,
    includePermanentBuffs: false,
    includeTemporaryBuffs: false,
  };

  const ev = evaluateLoadout(loadout, buffs, dataset);
  assert.equal(ev.stats.capacity.sources.museumBoostPct, 56);
});

test("Top-5 Optimizer for Max Luck respects unique-only rings (max 1 Ring of the Stars / Ring of Ra) and runs fast", () => {
  const req: OptimizerRequest = {
    mode: "single",
    primaryStat: "luck",
    targetStats: ["luck"],
    thresholds: [],
    ringSlots: 8,
    allowDuplicateRings: true,
    qualityTier: "max6",
    includeMutations: true,
    allowedMutationIds: [],
    includeLimited: true,
    maxBudgetCash: null,
    minToughness: 1,
    ownedOnlyMode: false,
    ownedItemIds: [],
    pinned: {},
    buffs: DEFAULT_BUFF_CONFIG,
  };

  // Warmup JIT once for deterministic timing
  generateTop5Builds(req, dataset);

  const t0 = performance.now();
  const top5 = generateTop5Builds(req, dataset);
  const ms = performance.now() - t0;

  console.log(
    `[Bench] Top-5 Max Luck solved in ${ms.toFixed(1)}ms | #1 Luck: ${top5[0].stats.luck.total.toLocaleString()} (${top5[0].loadout.panId} + ${top5[0].loadout.panEnchantId})`
  );

  assert.equal(top5.length, 5);
  assert.ok(ms < 50, `Expected ultra-fast solve (<50ms), got ${ms.toFixed(1)}ms`);

  // Verify unique-only ring constraints across ALL top 5 builds
  const uniqueOnlyIds = new Set(
    dataset.equipment
      .filter((e) => e.slot === "ring" && e.maxCopies === 1)
      .map((e) => e.id)
  );
  for (const b of top5) {
    assert.equal(b.loadout.rings.length, 8);
    const counts = new Map<string, number>();
    for (const r of b.loadout.rings) {
      counts.set(r.itemId, (counts.get(r.itemId) ?? 0) + 1);
      if (uniqueOnlyIds.has(r.itemId)) {
        assert.ok(
          (counts.get(r.itemId) ?? 0) <= 1,
          `Unique ring ${r.itemId} duplicated in build ${b.label}`
        );
      }
    }
  }
});

test("Threshold & Auto-Fill modes enforce pinned Pan and minimum Toughness / Size Boost", () => {
  const req: OptimizerRequest = {
    mode: "threshold",
    primaryStat: "luck",
    targetStats: ["luck"],
    thresholds: [{ stat: "size_boost", minValue: 500 }],
    ringSlots: 6,
    allowDuplicateRings: false,
    qualityTier: "max5",
    includeMutations: true,
    allowedMutationIds: [],
    includeLimited: false,
    maxBudgetCash: null,
    minToughness: 10,
    ownedOnlyMode: false,
    ownedItemIds: [],
    pinned: { panId: "diamond-pan" },
    buffs: DEFAULT_BUFF_CONFIG,
  };

  const top5 = generateTop5Builds(req, dataset);
  assert.ok(top5.length >= 1);
  assert.equal(top5[0].loadout.panId, "diamond-pan");
  assert.ok(top5[0].derived.totalToughness >= 10);
  assert.ok(top5[0].stats.size_boost.total >= 500);
  assert.equal(top5[0].meetsAllThresholds, true);
  // No duplicate rings
  const uniqueRings = new Set(top5[0].loadout.rings.map((r) => r.itemId));
  assert.equal(uniqueRings.size, 6);
});

test("Max Sell Boost optimizer selects Sell-specialized loadout & mutations", () => {
  const req: OptimizerRequest = {
    mode: "single",
    primaryStat: "sell_boost",
    targetStats: ["sell_boost"],
    thresholds: [],
    ringSlots: 8,
    allowDuplicateRings: true,
    qualityTier: "max6",
    includeMutations: true,
    allowedMutationIds: [],
    includeLimited: false,
    maxBudgetCash: null,
    minToughness: 1,
    ownedOnlyMode: false,
    ownedItemIds: [],
    pinned: {},
    buffs: DEFAULT_BUFF_CONFIG,
  };

  const top5 = generateTop5Builds(req, dataset);
  console.log(
    `[Bench] #1 Max Sell Boost: ${top5[0].stats.sell_boost.total.toLocaleString()}% (x${top5[0].derived.sellMultiplier} sell mult)`
  );
  assert.ok(top5[0].stats.sell_boost.total > 1500);
});

test("Stat Max multi-select (multiple stats without percentages) solves in under 50ms and optimizes all selected stats", () => {
  const pureLuckReq: OptimizerRequest = {
    mode: "single",
    primaryStat: "luck",
    targetStats: ["luck"],
    thresholds: [],
    ringSlots: 8,
    allowDuplicateRings: true,
    qualityTier: "max6",
    includeMutations: true,
    allowedMutationIds: [],
    includeLimited: true,
    maxBudgetCash: null,
    minToughness: 1,
    ownedOnlyMode: false,
    ownedItemIds: [],
    pinned: {},
    buffs: DEFAULT_BUFF_CONFIG,
  };

  const multiReq: OptimizerRequest = {
    ...pureLuckReq,
    primaryStat: "size_boost",
    targetStats: ["size_boost", "luck", "modifier_boost"],
  };

  // Warmup JIT once for deterministic timing
  const pureLuckBest = generateTop5Builds(pureLuckReq, dataset)[0];
  generateTop5Builds(multiReq, dataset);

  const t0 = performance.now();
  const top5 = generateTop5Builds(multiReq, dataset);
  const ms = performance.now() - t0;

  console.log(
    `[Bench] Top-5 Stat Max (3 stats) solved in ${ms.toFixed(2)}ms | #1 Pan: ${top5[0].loadout.panId} | Size: ${top5[0].stats.size_boost.total.toFixed(0)}%, Luck: ${top5[0].stats.luck.total.toFixed(0)}, Mod: ${top5[0].stats.modifier_boost.total.toFixed(0)}%`
  );
  assert.equal(top5.length, 5);
  assert.ok(ms < 50, `Expected Multi-Stat Max solve <50ms, got ${ms.toFixed(2)}ms`);
  // Selecting Size Boost + Luck + Modifier Boost must meaningfully lift Size & Mod over pure Luck
  assert.ok(
    top5[0].stats.size_boost.total > pureLuckBest.stats.size_boost.total,
    "Expected multi-stat build to raise Size Boost above pure-Luck build"
  );
  assert.ok(
    top5[0].stats.modifier_boost.total > pureLuckBest.stats.modifier_boost.total,
    "Expected multi-stat build to raise Modifier Boost above pure-Luck build"
  );
});

test("Area Progression: Stage 1 (Rubble Creek) recommends starter-only gear and enforces locked systems", () => {
  const req: OptimizerRequest = {
    mode: "single",
    primaryStat: "luck",
    targetStats: ["luck"],
    thresholds: [],
    ringSlots: 4,
    allowDuplicateRings: true,
    qualityTier: "max6",
    includeMutations: true,
    allowedMutationIds: [],
    includeLimited: false,
    maxBudgetCash: null,
    minToughness: 1,
    ownedOnlyMode: false,
    ownedItemIds: [],
    unlockedAreas: getAreasUpToStage(1),
    enforceAreaSystems: true,
    pinned: {},
    buffs: DEFAULT_BUFF_CONFIG,
  };

  const top5 = generateTop5Builds(req, dataset);
  assert.ok(top5.length >= 3, `Expected multiple starter options, got ${top5.length}`);

  const best = top5[0];
  const allowedPans = new Set(["rusty-pan", "plastic-pan", "metal-pan", "silver-pan"]);
  const allowedShovels = new Set([
    "rusty-shovel",
    "iron-shovel",
    "steel-shovel",
    "silver-shovel",
    "reinforced-shovel",
  ]);
  assert.ok(
    allowedPans.has(best.loadout.panId),
    `Expected Rubble Creek Pan, got ${best.loadout.panId}`
  );
  assert.ok(
    allowedShovels.has(best.loadout.shovelId),
    `Expected Rubble Creek Shovel, got ${best.loadout.shovelId}`
  );
  assert.equal(best.loadout.panEnchantId, null, "Pan enchants should be locked before Fortune River");
  assert.equal(best.loadout.shovelEnchantId, null, "Shovel enchants should be locked before Crystal Caverns");
  assert.equal(best.loadout.qualityTier, "max5", "6★ Forge should cap to 5★ before Magma Furnace");
  for (const r of best.loadout.rings) {
    assert.equal(r.mutationId, "none", "Mutations should be locked before Frozen Peak");
  }
  // Verify tie-breaker picks Reinforced Shovel (T3) rather than Rusty Shovel (T1)
  assert.equal(best.loadout.shovelId, "reinforced-shovel");
});

test("Area Progression: Stage 4 (Caldera Park) unlocks enchants & mid-game gear, Stage 6 (Frozen Peak) unlocks 6★ & mutations", () => {
  const base: Omit<OptimizerRequest, "unlockedAreas"> = {
    mode: "single",
    primaryStat: "luck",
    targetStats: ["luck"],
    thresholds: [],
    ringSlots: 6,
    allowDuplicateRings: true,
    qualityTier: "max6",
    includeMutations: true,
    allowedMutationIds: [],
    includeLimited: false,
    maxBudgetCash: null,
    minToughness: 1,
    ownedOnlyMode: false,
    ownedItemIds: [],
    enforceAreaSystems: true,
    pinned: {},
    buffs: DEFAULT_BUFF_CONFIG,
  };

  const stage4 = generateTop5Builds(
    { ...base, unlockedAreas: getAreasUpToStage(4) },
    dataset
  )[0];
  assert.ok(stage4.loadout.panEnchantId !== null, "Stage 4 should unlock Pan Enchants");
  assert.equal(stage4.loadout.qualityTier, "max5", "Stage 4 should still cap 6★ to 5★");
  assert.equal(stage4.loadout.rings[0]?.mutationId, "none", "Stage 4 should not have Frozen Peak mutations");

  const stage6 = generateTop5Builds(
    { ...base, unlockedAreas: getAreasUpToStage(6) },
    dataset
  )[0];
  assert.equal(stage6.loadout.qualityTier, "max6", "Stage 6 should unlock 6★ Magma Forge");
  assert.notEqual(
    stage6.loadout.rings[0]?.mutationId,
    "none",
    "Stage 6 (Frozen Peak) should unlock Equipment Mutations"
  );
  assert.ok(
    stage6.stats.luck.total > stage4.stats.luck.total * 2,
    "Stage 6 with 6★ + Mutations should significantly outscale Stage 4"
  );
});
