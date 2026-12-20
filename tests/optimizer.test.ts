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
    weights: {},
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
    weights: {},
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
    weights: {},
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

test("Hybrid Multi-Stat Top-5 solves in under 50ms for lag-free slider interaction", () => {
  const req: OptimizerRequest = {
    mode: "hybrid",
    primaryStat: "luck",
    weights: { size_boost: 45, luck: 35, modifier_boost: 20 },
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

  // Warmup JIT
  generateTop5Builds(req, dataset);

  const t0 = performance.now();
  const top5 = generateTop5Builds(req, dataset);
  const ms = performance.now() - t0;

  console.log(
    `[Bench] Top-5 Hybrid Multi-Stat solved in ${ms.toFixed(2)}ms | #1 Pan: ${top5[0].loadout.panId} + ${top5[0].loadout.panEnchantId}`
  );
  assert.equal(top5.length, 5);
  assert.ok(ms < 50, `Expected Hybrid solve <50ms, got ${ms.toFixed(2)}ms`);
});
