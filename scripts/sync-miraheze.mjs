/**
 * ============================================================================
 * Automated Miraheze Wiki Sync Script — Prospecting! Build Optimizer
 * ============================================================================
 * Fetches live wikitext directly from https://prospecting.miraheze.org/w/api.php
 * and parses Pans, Shovels, Equipment (Rings/Necklaces/Charms), Enchants,
 * Equipment Mutations, Museum Ores & Modifiers, Runes, Trinkets, Potions,
 * Totems, and Permanent Buffs into `src/data/miraheze-synced.json`.
 *
 * Usage: npm run sync-wiki
 */

import fs from "node:fs";
import path from "node:path";

const API_BASE = "https://prospecting.miraheze.org/w/api.php";
const WIKI_BASE = "https://prospecting.miraheze.org/wiki";
const OUT_FILE = path.resolve(process.cwd(), "src/data/miraheze-synced.json");

const PAGES_TO_FETCH = [
  "Pans",
  "Shovels",
  "Equipment",
  "Enchanting",
  "Mutations",
  "Museum",
  "Runes",
  "Trinkets",
  "Potions",
  "Permanent Buffs",
  "MVP",
  "Shard Merchant",
  "Minerals",
  "Blueprint",
  "Modifiers",
];

const AREA_STAGE_ORDER = [
  "rubble-creek",
  "fortune-river",
  "crystal-caverns",
  "caldera-park",
  "magma-furnace",
  "snowy-mountains",
  "overgrown-caves",
  "swamp-marsh",
  "meteor-valley",
  "sunscorched-desert",
  "the-void",
];

const LOCATION_PHRASE_TO_AREA = [
  ["pharaoh's tomb", "sunscorched-desert"],
  ["lifespring oasis", "sunscorched-desert"],
  ["mystic floodplains", "sunscorched-desert"],
  ["sandstone stream", "sunscorched-desert"],
  ["sunscorched desert", "sunscorched-desert"],
  ["resting traveler", "sunscorched-desert"],
  ["craftsman", "sunscorched-desert"],
  ["astral caverns", "meteor-valley"],
  ["starfall river", "meteor-valley"],
  ["meteor valley", "meteor-valley"],
  ["meteor falls", "meteor-valley"],
  ["timelocked sanctuary", "swamp-marsh"],
  ["fungal marsh", "swamp-marsh"],
  ["rotwood swamp", "swamp-marsh"],
  ["abyssal depths", "overgrown-caves"],
  ["abyssal depth", "overgrown-caves"],
  ["enchanted ruins", "overgrown-caves"],
  ["deeproot spring", "overgrown-caves"],
  ["overgrown grotto", "overgrown-caves"],
  ["frozen peak", "snowy-mountains"],
  ["frostbite waterfall", "snowy-mountains"],
  ["frostbitten path", "snowy-mountains"],
  ["frostbite river", "snowy-mountains"],
  ["snowy shores", "snowy-mountains"],
  ["snowy mountain", "snowy-mountains"],
  ["infernal heart", "magma-furnace"],
  ["the magma furnace", "magma-furnace"],
  ["magma furnace", "magma-furnace"],
  ["volcano", "magma-furnace"],
  ["ancient ruins", "caldera-park"],
  ["waterfall temple", "caldera-park"],
  ["windswept beach", "caldera-park"],
  ["volcanic springs", "caldera-park"],
  ["volcanic sands", "caldera-park"],
  ["caldera island", "caldera-park"],
  ["caldera park", "caldera-park"],
  ["azuralite oasis", "crystal-caverns"],
  ["crystal cavern river", "crystal-caverns"],
  ["crystal caverns", "crystal-caverns"],
  ["botanist", "crystal-caverns"],
  ["fortune river delta", "fortune-river"],
  ["sunset beach", "fortune-river"],
  ["fortune river", "fortune-river"],
  ["rubble creek deposits", "rubble-creek"],
  ["rubble creek sands", "rubble-creek"],
  ["rubble creek", "rubble-creek"],
  ["the void", "the-void"],
  ["interdimensional traveler", "the-void"],
];

function extractAreasFromText(text) {
  if (!text) return [];
  const lower = String(text).toLowerCase();
  const found = new Set();
  for (const [phrase, areaId] of LOCATION_PHRASE_TO_AREA) {
    if (lower.includes(phrase)) {
      found.add(areaId);
    }
  }
  return AREA_STAGE_ORDER.filter((id) => found.has(id));
}

function parseMineralDetails(wiki) {
  const map = new Map();
  if (!wiki) return map;
  const blocks = wiki.split("{{Mineral row slim").slice(1);
  for (const b of blocks) {
    const end = b.indexOf("\n}}");
    const chunk = end > 0 ? b.slice(0, end) : b.slice(0, 750);
    const nameM = chunk.match(/\|\s*name\s*=\s*([^\n]+)/);
    const locM = chunk.match(/\|\s*locations\s*=\s*([^\n]+)/);
    const valM = chunk.match(/\|\s*value\s*=\s*([^\n]+)/);
    const descM = chunk.match(/\|\s*description\s*=\s*([^\n]+)/);
    if (!nameM) continue;
    const displayName = cleanWikiText(nameM[1]);
    const nameKey = displayName.toLowerCase();
    const areas = new Set();
    const rawLocations = [];
    if (locM) {
      // Match both {{Location}} templates and [[Location]] wikilinks
      for (const m of locM[1].matchAll(/(?:\{\{|\[{2})([^}|[\]]+)(?:\}\}|\]{2})/g)) {
        const locLabel = cleanWikiText(m[1]);
        if (locLabel && !rawLocations.includes(locLabel)) {
          rawLocations.push(locLabel);
        }
        for (const a of extractAreasFromText(m[1])) {
          areas.add(a);
        }
      }
    }
    map.set(nameKey, {
      name: displayName,
      areas: AREA_STAGE_ORDER.filter((id) => areas.has(id)),
      locations: rawLocations,
      valuePerKg: valM ? parseNumber(valM[1], 0) : undefined,
      description: descM ? cleanWikiText(descM[1]) : undefined,
    });
  }
  return map;
}

function parseBlueprintDetails(wiki) {
  const map = new Map();
  if (!wiki) return map;
  const tabberStart = wiki.indexOf("<tabber>");
  const body = tabberStart !== -1 ? wiki.slice(tabberStart + 8) : wiki;
  const tabs = body.split(/\|-\|\s*/);
  for (const t of tabs) {
    const trimmed = t.trim();
    const m = trimmed.match(/^([^=\n]+?)\s+Blueprint\s*=/i);
    if (!m) continue;
    const equipId = slugify(m[1].trim());
    const head = trimmed.slice(0, 750);
    const isEventShop = /haunted creek|easter event|seashell isle|north pole/i.test(head);
    const areas = isEventShop ? [] : extractAreasFromText(head);

    // Build concise human-readable obtainment summary from Miraheze Blueprint tab
    const lines = head
      .split("\n")
      .map((l) => l.trim())
      .filter(
        (l) =>
          l &&
          !l.startsWith("=") &&
          !l.startsWith("[[File:") &&
          !l.startsWith("{{Quest") &&
          !l.startsWith("|") &&
          !l.startsWith("}}") &&
          !/Blueprint\s*=/i.test(l)
      )
      .map((l) => cleanWikiText(l.replace(/^\*\s*/, "")))
      .filter((l) => l.length > 3 && !/^blueprint$/i.test(l));

    const guide = lines.slice(0, 3).join(" · ");
    map.set(equipId, {
      areaId: areas[0],
      guide: guide || undefined,
    });
  }
  return map;
}

function parseModifierGuides(wiki) {
  const map = new Map();
  if (!wiki) return map;
  const sections = wiki.split(/\n==\s*([^=\n]+?)\s*==\s*\n/);
  for (let i = 1; i < sections.length; i += 2) {
    const name = cleanWikiText(sections[i]);
    const body = sections[i + 1] || "";
    if (!name || /modifier|limited/i.test(name.toLowerCase()) && !body.includes("Sell Price")) {
      continue;
    }
    const grab = (label) => {
      const re = new RegExp(`\\*\\s*'''${label}:'''\\s*([^\\n]+)`, "i");
      const m = body.match(re);
      return m ? cleanWikiText(m[1]) : "";
    };
    const tools = grab("Tools");
    const equip = grab("Equipment");
    const locBoost = grab("Location Boosts");
    const evtBoost = grab("Event Boosts");
    const chance = grab("Chance");

    const parts = [];
    if (chance) parts.push(`Chance: ${chance}`);
    if (tools && !/^none$/i.test(tools)) parts.push(`Tools: ${tools}`);
    if (equip && !/^none$/i.test(equip)) parts.push(`Equipment: ${equip}`);
    if (locBoost && !/^none$/i.test(locBoost)) parts.push(`Location: ${locBoost}`);
    if (evtBoost && !/^none$/i.test(evtBoost)) parts.push(`Event: ${evtBoost}`);

    if (parts.length > 0) {
      map.set(slugify(name), {
        chanceText: chance || undefined,
        guide: parts.join(" · "),
      });
    }
  }
  return map;
}

function enrichProgressionAreas({
  pans,
  shovels,
  equipment,
  museumOres,
  museumModifiers,
  equipmentMutations,
  runes,
  trinkets,
  permanentBuffs,
  mineralDetails,
  blueprintDetails,
  modifierGuides,
}) {
  const stageIdx = (a) => AREA_STAGE_ORDER.indexOf(a);
  const mineralNamesDesc = [...mineralDetails.keys()].sort(
    (a, b) => b.length - a.length
  );

  for (const p of pans) {
    if (/upon joining/i.test(p.location)) {
      p.areaIds = [];
    } else if (/the void/i.test(p.location)) {
      p.areaIds = ["the-void"];
    } else if (p.isLimited) {
      p.areaIds = [];
    } else {
      p.areaIds = extractAreasFromText(p.location);
    }
  }

  for (const s of shovels) {
    if (/upon joining/i.test(s.location)) {
      s.areaIds = [];
    } else if (/the void/i.test(s.location)) {
      s.areaIds = ["the-void"];
    } else if (s.isLimited) {
      s.areaIds = [];
    } else {
      s.areaIds = extractAreasFromText(s.location);
    }
  }

  for (const o of museumOres) {
    const info = mineralDetails.get(o.name.toLowerCase());
    const areas = info?.areas || [];
    o.areaIds = areas;
    if (info?.locations?.length) o.locations = info.locations;
    if (info?.valuePerKg) o.valuePerKg = info.valuePerKg;
    if (info?.description) o.description = info.description;
    // Ores that only spawn in seasonal event areas (Seashell Beach, Haunted Creek, North Pole)
    if (areas.length === 0) {
      o.isLimited = true;
    }
  }

  for (const mod of museumModifiers) {
    const g = modifierGuides.get(mod.id);
    if (g?.guide) mod.obtainmentGuide = g.guide;
    if (g?.chanceText && (!mod.chanceText || mod.chanceText === "?")) {
      mod.chanceText = g.chanceText;
    }
  }

  const MUTATION_GUIDES = {
    none: "Default unmutated crafted equipment from Blacksmith Crafting Anvil.",
    silver: "Randomly rolls on craft or reroll at the Mutation Forge (Frozen Peak) using the item's Catalyst (14%–32% odds).",
    gold: "Randomly rolls on craft or reroll at the Mutation Forge (Frozen Peak) using the item's Catalyst (5.6%–26% odds).",
    diamond: "Randomly rolls at the Mutation Forge (Frozen Peak) (2.5%–20% odds) or guaranteed via a Diamond Catalyst.",
    granite: "Randomly rolls at the Mutation Forge (Frozen Peak) using the item's Catalyst (1.2%–13% odds).",
    overclocked: "Randomly rolls at the Mutation Forge (Frozen Peak) using the item's Catalyst (1.3%–16% odds).",
    prismatic: "Rare roll at the Mutation Forge (Frozen Peak) (0.56%–8% with 1–15 catalysts) or guaranteed via a Prismatic Catalyst.",
    festive: "Limited Christmas mutation — rolls during Candy Canes event or guaranteed via a Festive Catalyst at Mutation Forge.",
    sunforged: "ONLY obtainable by applying a Scarab Catalyst at the Mutation Forge (Frozen Peak); Scarab Catalysts drop from Sunscorched Desert / Pharaoh's Tomb.",
  };
  for (const mut of equipmentMutations) {
    if (MUTATION_GUIDES[mut.id]) {
      mut.obtainmentGuide = MUTATION_GUIDES[mut.id];
    }
  }

  for (const r of runes) {
    r.areaIds = extractAreasFromText(r.location);
  }

  for (const tr of trinkets) {
    if (tr.isLimited || /seashell isle/i.test(tr.location)) {
      tr.areaIds = [];
    } else {
      tr.areaIds = extractAreasFromText(`${tr.location} ${tr.obtainment}`);
    }
  }

  for (const pb of permanentBuffs) {
    if (pb.isMvp || /daily login/i.test(pb.source)) {
      pb.areaIds = [];
    } else {
      pb.areaIds = extractAreasFromText(pb.source);
    }
  }

  for (const eq of equipment) {
    const bpInfo = blueprintDetails.get(eq.id);
    if (bpInfo?.areaId) {
      eq.blueprintAreaId = bpInfo.areaId;
    }
    if (bpInfo?.guide) {
      eq.blueprintGuide = bpInfo.guide;
    }

    let rem = `${eq.recipeText || ""} ${eq.catalyst || ""}`.toLowerCase();
    const requiredIngredientAreas = [];
    const ingredientSources = [];
    for (const mn of mineralNamesDesc) {
      const escaped = mn.replace(/[.*+?^$|()[\]{}\\]/g, "\\$&");
      const re = new RegExp(`(^|[^a-z])${escaped}($|[^a-z])`, "g");
      if (re.test(rem)) {
        const info = mineralDetails.get(mn);
        const areas = info?.areas || [];
        if (areas.length > 0) {
          requiredIngredientAreas.push(areas);
        }
        if (info) {
          ingredientSources.push({
            name: info.name,
            locations: info.locations || [],
          });
        }
        rem = rem.replace(re, " ");
      }
    }
    eq.requiredIngredientAreas = requiredIngredientAreas;
    if (ingredientSources.length > 0) {
      eq.ingredientSources = ingredientSources;
    }

    // Derive earliest linear progression area for clean UI badges
    const bpArea = bpInfo?.areaId;
    let minStage = bpArea && bpArea !== "the-void" ? stageIdx(bpArea) : 0;
    let needsVoid = bpArea === "the-void";
    for (const opts of requiredIngredientAreas) {
      const regular = opts.filter((a) => a !== "the-void");
      if (regular.length === 0 && opts.includes("the-void")) {
        needsVoid = true;
        continue;
      }
      const earliest = Math.min(...regular.map(stageIdx).filter((i) => i >= 0));
      if (earliest > minStage) minStage = earliest;
    }
    eq.minAreaId = needsVoid ? "the-void" : AREA_STAGE_ORDER[minStage];
  }
}

function slugify(name) {
  return String(name)
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function cleanWikiText(raw) {
  if (!raw) return "";
  return String(raw)
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, "")
    .replace(/<ref[^>]*\/>/gi, "")
    .replace(/<br\s*\/?>/gi, ", ")
    .replace(/<sup>[\s\S]*?<\/sup>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\{\{Stat\|([^}|]+)(?:\|[^}]*)?\}\}/gi, "$1")
    .replace(/\{\{Enchant\|([^}|]+)(?:\|[^}]*)?\}\}/gi, "$1")
    .replace(/\{\{\$\|([^}]+)\}\}/gi, "$$$1")
    .replace(/\{\{Meteor Shards\|([^}]+)\}\}/gi, "$1 Meteor Shards")
    .replace(/\{\{Sand Dollars\|([^}]+)\}\}/gi, "$1 Sand Dollars")
    .replace(/\{\{Candy\|([^}]+)\}\}/gi, "$1 Candy")
    .replace(/\{\{([^{}|]+)(?:\|[^{}]+)?\}\}/g, "$1")
    .replace(/\[\[(?:[^|\]]+\|)?([^\]]+)\]\]/g, "$1")
    .replace(/&nbsp;/g, " ")
    .replace(/&times;/g, "×")
    .replace(/&amp;/g, "&")
    .replace(/'''?/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseNumber(val, fallback = 0) {
  if (val === undefined || val === null) return fallback;
  const cleaned = String(val).replace(/[,$%\s×x]/gi, "").replace(/−/g, "-");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeStatKey(rawLabel) {
  const s = cleanWikiText(rawLabel).toLowerCase().trim();
  if (s === "luck") return "luck";
  if (s === "night luck") return "night_luck";
  if (s === "capacity") return "capacity";
  if (s === "dig strength" || s === "dig str") return "dig_strength";
  if (s === "dig speed") return "dig_speed";
  if (s === "shake strength" || s === "shake str" || s === "pan strength") return "shake_strength";
  if (s === "shake speed" || s === "pan speed") return "shake_speed";
  if (s === "size boost" || s === "size") return "size_boost";
  if (s === "sell boost" || s === "sell value") return "sell_boost";
  if (s === "modifier boost" || s === "mod boost") return "modifier_boost";
  if (s === "inventory size" || s === "inventory") return "inventory_size";
  if (s === "toughness") return "toughness";
  if (s === "walkspeed" || s === "walk speed") return "walkspeed";
  if (s === "jump power" || s === "jump") return "jump_power";
  if (s === "status timer speed") return "status_timer_speed";
  return null;
}

/**
 * Extract balanced `{{TemplateName ... }}` blocks from MediaWiki wikitext.
 */
function extractTemplates(text, templateName) {
  const results = [];
  const lowerTarget = templateName.toLowerCase();
  let i = 0;
  while (i < text.length) {
    const start = text.indexOf("{{", i);
    if (start === -1) break;
    // Check template name immediately after {{
    const after = text.slice(start + 2);
    const nameMatch = after.match(/^\s*([^|\n}]+)/);
    if (nameMatch && nameMatch[1].trim().toLowerCase() === lowerTarget) {
      let depth = 0;
      let j = start;
      while (j < text.length) {
        if (text[j] === "{" && text[j + 1] === "{") {
          depth++;
          j += 2;
          continue;
        }
        if (text[j] === "}" && text[j + 1] === "}") {
          depth--;
          j += 2;
          if (depth === 0) break;
          continue;
        }
        j++;
      }
      const rawBlock = text.slice(start, j);
      const inner = rawBlock.slice(2, -2);
      const params = parseTemplateParams(inner);
      results.push({ index: start, params, raw: rawBlock });
      i = j;
    } else {
      i = start + 2;
    }
  }
  return results;
}

function parseTemplateParams(inner) {
  const parts = [];
  let current = "";
  let braceDepth = 0;
  let bracketDepth = 0;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    const next = inner[i + 1];
    if (ch === "{" && next === "{") {
      braceDepth++;
      current += "{{";
      i++;
      continue;
    }
    if (ch === "}" && next === "}") {
      braceDepth = Math.max(0, braceDepth - 1);
      current += "}}";
      i++;
      continue;
    }
    if (ch === "[" && next === "[") {
      bracketDepth++;
      current += "[[";
      i++;
      continue;
    }
    if (ch === "]" && next === "]") {
      bracketDepth = Math.max(0, bracketDepth - 1);
      current += "]]";
      i++;
      continue;
    }
    if (ch === "|" && braceDepth === 0 && bracketDepth === 0) {
      parts.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  if (current) parts.push(current);

  const map = {};
  for (let idx = 1; idx < parts.length; idx++) {
    const eq = parts[idx].indexOf("=");
    if (eq !== -1) {
      const k = parts[idx].slice(0, eq).trim().toLowerCase();
      const v = parts[idx].slice(eq + 1).trim();
      map[k] = v;
    }
  }
  return map;
}

function parseRange(valStr, s6Str) {
  const cleaned = cleanWikiText(valStr || "").replace(/−/g, "-");
  const isPercent = cleaned.includes("%") || (s6Str || "").includes("%");
  const nums = cleaned.match(/-?\d+(?:,\d+)*(?:\.\d+)?/g)?.map((n) => parseNumber(n)) ?? [];
  const min = nums.length >= 1 ? nums[0] : 0;
  const max5 = nums.length >= 2 ? nums[1] : min;

  let max6 = Math.round(max5 * 1.1 * 100) / 100;
  let isEstimated6 = true;
  if (s6Str && !String(s6Str).includes("?")) {
    const c6 = cleanWikiText(s6Str).replace(/−/g, "-");
    const n6 = c6.match(/-?\d+(?:,\d+)*(?:\.\d+)?/g)?.map((n) => parseNumber(n)) ?? [];
    if (n6.length >= 2) {
      max6 = n6[1];
      isEstimated6 = false;
    } else if (n6.length === 1) {
      max6 = n6[0];
      isEstimated6 = false;
    }
  }
  return { min, max5, max6, isPercent, isEstimated6 };
}

function parsePans(wiki) {
  const limitedIdx = wiki.search(/==\s*Limited-Time Pans\s*==/i);
  const blocks = extractTemplates(wiki, "Pan row");
  const pans = [];

  for (const b of blocks) {
    const p = b.params;
    const name = cleanWikiText(p.name);
    if (!name) continue;
    const isLimited = limitedIdx !== -1 && b.index > limitedIdx;

    let price = 0;
    let currency = "cash";
    if (p.candy) {
      price = parseNumber(p.candy);
      currency = "candy";
    } else if (p.ornament || p.ornaments) {
      price = parseNumber(p.ornament || p.ornaments);
      currency = "ornament";
    } else if (p["heart crystal"] || p["heart crystals"]) {
      price = parseNumber(p["heart crystal"] || p["heart crystals"]);
      currency = "heart_crystal";
    } else {
      price = parseNumber(p.price, 0);
      currency = "cash";
    }

    // Speed normalization: 1.25 -> 125; 120% -> 120
    const rawSpeed = String(p.speed || "1").trim();
    const shakeSpeed = rawSpeed.includes("%")
      ? parseNumber(rawSpeed, 100)
      : Math.round(parseNumber(rawSpeed, 1) * 100);

    const passiveRaw = cleanWikiText(p.passive || "");
    const passiveStats = {};
    const passiveBoosts = {};
    let totemResonancePct = 0;

    // Extract +X% Size Boost, +X% Modifier Boost, +X% Sell Boost, -X% Size Boost
    const statMatches = [
      ...passiveRaw.matchAll(/([+-]?\d+(?:\.\d+)?)%?\s+(Size Boost|Modifier Boost|Sell Boost|Luck|Capacity|Dig Strength|Shake Strength)/gi),
    ];
    for (const m of statMatches) {
      const val = parseNumber(m[1]);
      const key = normalizeStatKey(m[2]);
      if (key && key !== "luck") {
        passiveStats[key] = (passiveStats[key] || 0) + val;
      }
    }
    // Check 1.1× additional Luck (Nebula Pan)
    const multLuckMatch = passiveRaw.match(/(\d+(?:\.\d+)?)\s*[×x]\s*additional\s+Luck/i);
    if (multLuckMatch) {
      const factor = parseNumber(multLuckMatch[1], 1);
      if (factor > 1) {
        passiveBoosts.luck = Number(((passiveBoosts.luck || 0) + (factor - 1)).toFixed(3));
      }
    }
    if (/increased buffs from totems/i.test(passiveRaw)) {
      totemResonancePct = 25;
    }

    pans.push({
      id: slugify(name),
      name,
      description: cleanWikiText(p.description || ""),
      color: p["name color"] || "#f59e0b",
      price,
      currency,
      luck: parseNumber(p.luck, 1),
      capacity: parseNumber(p.capacity, 5),
      shake_strength: parseNumber(p.strength, 1),
      shake_speed: shakeSpeed,
      passiveText: passiveRaw,
      passiveStats,
      passiveBoosts,
      ...(totemResonancePct ? { totemResonancePct } : {}),
      location: cleanWikiText(p.location || ""),
      isLimited,
      wikiUrl: `${WIKI_BASE}/${encodeURIComponent(name.replace(/ /g, "_"))}`,
    });
  }
  return pans;
}

function parseShovels(wiki) {
  const limitedIdx = wiki.search(/==\s*Limited-Time Shovels\s*==/i);
  const blocks = extractTemplates(wiki, "Shovel row");
  const shovels = [];

  for (const b of blocks) {
    const p = b.params;
    const name = cleanWikiText(p.name);
    if (!name) continue;
    const isLimited = limitedIdx !== -1 && b.index > limitedIdx;

    let price = 0;
    let currency = "cash";
    if (p.candy) {
      price = parseNumber(p.candy);
      currency = "candy";
    } else if (p.ornament || p.ornaments) {
      price = parseNumber(p.ornament || p.ornaments);
      currency = "ornament";
    } else if (p["heart crystal"] || p["heart crystals"]) {
      price = parseNumber(p["heart crystal"] || p["heart crystals"]);
      currency = "heart_crystal";
    } else {
      price = parseNumber(p.price, 0);
      currency = "cash";
    }

    const rawSpeed = String(p.speed || "1").trim();
    const digSpeed = rawSpeed.includes("%")
      ? parseNumber(rawSpeed, 100)
      : Math.round(parseNumber(rawSpeed, 1) * 100);

    const desc = cleanWikiText(p.description || "");
    const passiveText = cleanWikiText(p.passive || "");
    const combined = `${passiveText} ${desc}`;
    const passiveBoosts = {};
    let totemResonancePct = 0;

    const multLuckMatch = combined.match(/(\d+(?:\.\d+)?)\s*[×x]\s*additional\s+Luck/i);
    if (multLuckMatch) {
      const factor = parseNumber(multLuckMatch[1], 1);
      if (factor > 1) passiveBoosts.luck = Number((factor - 1).toFixed(3));
    }
    const totemMatch = combined.match(/\+(\d+)%\s*buffs from Totems/i);
    if (totemMatch) {
      totemResonancePct = parseNumber(totemMatch[1], 25);
    }

    shovels.push({
      id: slugify(name),
      name,
      description: desc,
      price,
      currency,
      dig_strength: parseNumber(p.strength, 1),
      dig_speed: digSpeed,
      toughness: parseNumber(p.toughness, 1),
      passiveText: passiveText || (combined.includes("Passive:") ? combined.split("Passive:")[1].replace(/\)$/, "").trim() : ""),
      passiveBoosts,
      ...(totemResonancePct ? { totemResonancePct } : {}),
      location: cleanWikiText(p.location || ""),
      isLimited,
      wikiUrl: `${WIKI_BASE}/${encodeURIComponent(name.replace(/ /g, "_"))}`,
    });
  }
  return shovels;
}

function parseEquipment(wiki) {
  const limitedIdx = wiki.search(/==\s*Limited-Time Equipment\s*==/i);
  const blocks = extractTemplates(wiki, "Equipment row");

  // Track rarity tabber headers (`|-|Common=`, `|-|Uncommon=`, etc.)
  const rarityHeaders = [];
  const headerRegex = /\|-\|\s*(Common|Uncommon|Rare|Epic|Legendary|Mythic|Exotic)\s*=/gi;
  let m;
  while ((m = headerRegex.exec(wiki)) !== null) {
    rarityHeaders.push({ index: m.index, rarity: m[1].toLowerCase() });
  }

  function findRarityAt(idx) {
    let found = "common";
    for (const h of rarityHeaders) {
      if (h.index < idx) found = h.rarity;
      else break;
    }
    return found;
  }

  const equipment = [];
  for (const b of blocks) {
    const p = b.params;
    const name = cleanWikiText(p.name);
    if (!name) continue;

    const slotRaw = cleanWikiText(p.slot || "ring").toLowerCase();
    const slot = slotRaw.includes("neck")
      ? "necklace"
      : slotRaw.includes("charm")
        ? "charm"
        : "ring";

    const rarity = findRarityAt(b.index);
    const isLimited = limitedIdx !== -1 && b.index > limitedIdx;
    const desc = cleanWikiText(p.description || "");
    const requiresBlueprint = /blueprint/i.test(desc);
    const uniqueOnly = /only one can be worn/i.test(desc);

    let price = 0;
    let currency = "cash";
    if (p.candy) {
      price = parseNumber(p.candy);
      currency = "candy";
    } else if (p.ornament || p.ornaments) {
      price = parseNumber(p.ornament || p.ornaments);
      currency = "ornament";
    } else if (p["heart crystal"] || p["heart crystals"]) {
      price = parseNumber(p["heart crystal"] || p["heart crystals"]);
      currency = "heart_crystal";
    } else {
      price = parseNumber(p.price, 0);
      currency = "cash";
    }

    // Extract catalyst mineral (marked with <sup> c</sup> or "(Catalyst: [[Mineral]])")
    const rawRecipe = p.recipe || "";
    let catalyst;
    const explicitCat = rawRecipe.match(/Catalyst:\s*\[\[([^|\]]+)/i);
    if (explicitCat) {
      catalyst = explicitCat[1].trim();
    } else {
      const supCat = rawRecipe.match(/\[\[([^|\]]+)\]\]\s*<sup>[^<]*c[^<]*<\/sup>/i);
      if (supCat) catalyst = supCat[1].trim();
    }

    const stats = {};
    let nightLuck;
    let statusTimerReductionPct;

    for (let k = 1; k <= 9; k++) {
      const rawStat = p[`stat${k}`];
      const rawVal = p[`val${k}`];
      const rawS6 = p[`s6val${k}`];
      if (!rawStat || !rawVal) continue;
      const key = normalizeStatKey(rawStat);
      if (!key) continue;
      const range = parseRange(rawVal, rawS6);
      if (key === "night_luck") {
        nightLuck = range;
      } else if (key === "status_timer_speed") {
        statusTimerReductionPct = Math.abs(range.max5);
      } else {
        stats[key] = range;
      }
    }

    equipment.push({
      id: slugify(name),
      name,
      description: desc,
      color: p["name color"] || "#e2e8f0",
      rarity,
      slot,
      price,
      currency,
      recipeText: cleanWikiText(rawRecipe),
      ...(catalyst ? { catalyst } : {}),
      requiresBlueprint,
      isLimited,
      maxCopies: slot === "ring" ? (uniqueOnly ? 1 : 8) : 1,
      stats,
      ...(nightLuck ? { nightLuck } : {}),
      ...(statusTimerReductionPct ? { statusTimerReductionPct } : {}),
      wikiUrl: `${WIKI_BASE}/Equipment`,
    });
  }

  return equipment;
}

function parseEnchants(wiki) {
  const shovelSplit = wiki.indexOf("|-| Shovels");
  const panSection = shovelSplit !== -1 ? wiki.slice(0, shovelSplit) : wiki;
  const shovelSection = shovelSplit !== -1 ? wiki.slice(shovelSplit) : "";

  const panEnchants = [];
  const panTableMatch = panSection.match(/\{\|[\s\S]*?\|\}/);
  if (panTableMatch) {
    const rows = panTableMatch[0].split(/\n\|-\s*\n/).slice(1);
    for (const row of rows) {
      const cells = row
        .split(/\n\|\s*/)
        .map((c) => c.replace(/^\|/, "").trim())
        .filter(Boolean);
      if (cells.length < 2) continue;
      const name = cleanWikiText(cells[0]).replace(/^\|\s*/, "").trim();
      if (!name || name.startsWith("!")) continue;
      const rawEffects = cells[1].replace(/^[^|]*\|\s*/, "");
      const effectsClean = cleanWikiText(rawEffects);
      const aur = cleanWikiText((cells[2] || "").replace(/^[^|]*\|\s*/, ""));
      const aet = cleanWikiText((cells[3] || "").replace(/^[^|]*\|\s*/, ""));
      const aem = cleanWikiText((cells[4] || "").replace(/^[^|]*\|\s*/, ""));
      const notes = cleanWikiText((cells[5] || "").replace(/^[^|]*\|\s*/, ""));

      const panMult = {};
      const panFlat = {};

      // Parse lines separated by <br>
      const effectLines = rawEffects.split(/<br\s*\/?>/i).map((l) => cleanWikiText(l));
      for (const line of effectLines) {
        const norm = line.replace(/−/g, "-");
        // Pattern 1: "1.3× Pan Luck & +75 Luck" or "0.75× Pan Capacity & -20 Capacity"
        const combo = norm.match(
          /(\d+(?:\.\d+)?)\s*[×x]\s*Pan\s+([A-Za-z ]+?)\s*&\s*([+-]?\d+(?:\.\d+)?)\s*(%?)[\s]+([A-Za-z ]+)/i
        );
        if (combo) {
          const multVal = parseNumber(combo[1], 1);
          const flatVal = parseNumber(combo[3], 0);
          const statKey = normalizeStatKey(combo[2]) || normalizeStatKey(combo[5]);
          if (statKey) {
            panMult[statKey] = multVal;
            panFlat[statKey] = (panFlat[statKey] || 0) + flatVal;
          }
          continue;
        }
        // Pattern 2: "+50% Sell Boost", "+0.4 Shake Speed", "-50% Size Boost", "+5 Luck"
        const single = norm.match(/([+-]?\d+(?:\.\d+)?)\s*(%?)\s+([A-Za-z ]+)/i);
        if (single) {
          let val = parseNumber(single[1], 0);
          const hasPct = single[2] === "%";
          const statKey = normalizeStatKey(single[3]);
          if (statKey) {
            // Special case from Miraheze: Hyperspeed "+0.4 Shake Speed" = +40 Shake Speed points
            if (statKey === "shake_speed" && !hasPct && Math.abs(val) < 5) {
              val = Math.round(val * 100);
            }
            panFlat[statKey] = (panFlat[statKey] || 0) + val;
          }
        }
      }

      panEnchants.push({
        id: slugify(name),
        name,
        effectsText: effectsClean,
        panMult,
        panFlat,
        auroriteChance: aur,
        aetheriteChance: aet,
        aetheriumChance: aem,
        bookAvailable: /book/i.test(notes),
        wikiUrl: `${WIKI_BASE}/Enchanting`,
      });
    }
  }

  const shovelEnchants = [];
  const shvTableMatch = shovelSection.match(/\{\|[\s\S]*?\|\}/);
  if (shvTableMatch) {
    const rows = shvTableMatch[0].split(/\n\|-\s*\n/).slice(1);
    for (const row of rows) {
      const cells = row
        .split(/\n\|\s*/)
        .map((c) => c.replace(/^\|/, "").trim())
        .filter(Boolean);
      if (cells.length < 2) continue;
      const name = cleanWikiText(cells[0]).replace(/^\|\s*/, "").trim();
      if (!name || name.startsWith("!")) continue;
      const effectsClean = cleanWikiText(cells[1]);
      const aet = cleanWikiText((cells[2] || "").replace(/^[^|]*\|\s*/, "")).replace(
        /(\d+(?:\.\d+)?%)[\d.]+$/,
        "$1"
      );
      const aem = cleanWikiText((cells[3] || "").replace(/^[^|]*\|\s*/, "")).replace(
        /(\d+(?:\.\d+)?%)[\d.]+$/,
        "$1"
      );
      const locked = /locked/i.test(cleanWikiText(cells[4] || "")) && !/not locked/i.test(cleanWikiText(cells[4] || ""));

      const entry = {
        id: slugify(name),
        name,
        effectsText: effectsClean,
        aetheriteChance: aet,
        aetheriumChance: aem,
        seedOfLightLocked: locked,
        wikiUrl: `${WIKI_BASE}/Enchanting#tabber-Shovels`,
      };

      if (name.toLowerCase() === "toughened") entry.flatToughness = 2;
      if (name.toLowerCase() === "rhythmic") entry.conditionalBoosts = { luck: 0.3 };
      if (name.toLowerCase() === "non euclidean") entry.conditionalBoosts = { capacity: 1.0 };
      if (name.toLowerCase() === "overdrive") entry.digStrengthCritMult = 1.6;
      if (name.toLowerCase() === "mythical") entry.mythicExoticDupChance = 0.1;

      shovelEnchants.push(entry);
    }
  }

  return { panEnchants, shovelEnchants };
}

function parseMutations(wiki) {
  const mutations = [
    {
      id: "none",
      name: "None",
      universalMultiplier: 1.0,
      additiveBonuses: {},
      isLimited: false,
      notes: "Unmutated crafted equipment.",
      wikiUrl: `${WIKI_BASE}/Mutations`,
    },
  ];

  const effectsIdx = wiki.search(/==\s*Effects\s*==/i);
  if (effectsIdx === -1) return mutations;
  const slice = wiki.slice(effectsIdx, effectsIdx + 1800);
  const lines = slice.split("\n").filter((l) => l.trim().startsWith("*"));

  for (const line of lines) {
    const clean = cleanWikiText(line.replace(/^\*\s*/, ""));
    const match = clean.match(/^([A-Za-z]+):\s*(\d+(?:\.\d+)?)\s*[×x](.*)$/i);
    if (!match) continue;
    const name = match[1].trim();
    const mult = parseNumber(match[2], 1);
    const rest = match[3] || "";
    const additiveBonuses = {};

    const bonusMatches = [
      ...rest.matchAll(/([+-]?\d+(?:\.\d+)?)%?\s+(Luck|Capacity|Dig Strength|Dig Speed|Shake Strength|Shake Speed|Size Boost|Sell Boost|Modifier Boost)/gi),
    ];
    for (const bm of bonusMatches) {
      const key = normalizeStatKey(bm[2]);
      if (key) additiveBonuses[key] = parseNumber(bm[1], 0);
    }

    mutations.push({
      id: slugify(name),
      name,
      universalMultiplier: mult,
      additiveBonuses,
      isLimited: name.toLowerCase() === "festive",
      notes: rest ? rest.replace(/^,\s*/, "").trim() : `${mult}× universal stat multiplier`,
      wikiUrl: `${WIKI_BASE}/Mutations`,
    });
  }
  return mutations;
}

function parseMuseum(wiki) {
  const rarityList = [
    "common",
    "uncommon",
    "rare",
    "epic",
    "legendary",
    "mythic",
    "exotic",
  ];
  const ores = [];

  for (let idx = 0; idx < rarityList.length; idx++) {
    const rarity = rarityList[idx];
    const sectionRe = new RegExp(`===[^\\n]*${rarity}\\s+Ores[^\\n]*===`, "i");
    const m = sectionRe.exec(wiki);
    if (!m) continue;
    const start = m.index;
    const nextTableEnd = wiki.indexOf("|}", start);
    if (nextTableEnd === -1) continue;
    const tableStr = wiki.slice(start, nextTableEnd);
    const rows = tableStr.split(/\n\|-\s*\n/).slice(1);

    for (const row of rows) {
      const normalized = row.replace(/\n\s*\|\|/g, " || ").replace(/\n\|\s*/g, " || ");
      const cells = normalized
        .split("||")
        .map((c) => c.replace(/^\|/, "").trim())
        .filter(Boolean);
      if (cells.length < 4) continue;
      const name = cleanWikiText(cells[0]).replace(/^\|\s*/, "").trim();
      if (!name || name.startsWith("!")) continue;
      const minWeightKg = parseNumber(cleanWikiText(cells[1]), 20);
      const bonusRaw = cells[2];
      const maxBoostRaw = cleanWikiText(cells[3]).replace(/−/g, "-");

      // Parse stat names in order
      const statTags = [...bonusRaw.matchAll(/\{\{Stat\|([^}|]+)\}\}/gi)].map((x) =>
        normalizeStatKey(x[1])
      );
      const boostNums = (maxBoostRaw.match(/-?\d+(?:\.\d+)?/g) || []).map((n) =>
        parseNumber(n)
      );

      const boosts = {};
      if (statTags.length > 0 && boostNums.length > 0) {
        for (let s = 0; s < statTags.length; s++) {
          const sk = statTags[s];
          if (!sk) continue;
          const val = boostNums[s] !== undefined ? boostNums[s] : boostNums[0];
          boosts[sk] = val;
        }
      }

      const lower = name.toLowerCase();
      const isLimited = [
        "rock candy",
        "candy cane",
        "peppermint prism",
        "lost soul",
        "pumpkin soul",
        "north star",
        "gloomcap",
        "gloomberry",
      ].includes(lower);

      ores.push({
        id: slugify(name),
        name,
        rarity,
        minWeightKg,
        boosts,
        isLimited,
        wikiUrl: `${WIKI_BASE}/${encodeURIComponent(name.replace(/ /g, "_"))}`,
      });
    }
  }

  // Parse Modifier Bonuses table
  const modifiers = [];
  const modHeading = wiki.search(/==\s*Modifier Bonuses\s*==/i);
  if (modHeading !== -1) {
    const modEnd = wiki.indexOf("|}", modHeading);
    const modTable = wiki.slice(modHeading, modEnd);
    const rows = modTable.split(/\n\|-\s*\n/).slice(1);
    for (const row of rows) {
      const cells = row
        .split(/\n\|\s*|\|\|/)
        .map((c) => c.replace(/^\|/, "").trim())
        .filter(Boolean);
      if (cells.length < 2) continue;
      const name = cleanWikiText(cells[0]).replace(/^\|\s*/, "").trim();
      if (!name || name.startsWith("!")) continue;
      const bonusRaw = cells[1];
      const chanceRaw = cleanWikiText(cells[2] || "");
      const stats = [...bonusRaw.matchAll(/\{\{Stat\|([^}|]+)\}\}/gi)]
        .map((x) => normalizeStatKey(x[1]))
        .filter(Boolean);
      const riderStrength = /2\s*(?:&times;|×|x)/i.test(bonusRaw) ? 2 : 1;
      const colorMatch = cells[0].match(/color:\s*(#[0-9a-fA-F]{3,8})/);
      const lower = name.toLowerCase();
      const isLimited = [
        "electrified",
        "ghostly",
        "spooky",
        "jolly",
        "charming",
        "rosy",
        "summer",
        "tidal",
        "hearthflame",
      ].includes(lower);
      const isSpecialSource =
        isLimited || ["treasured", "entombed", "voidtorn", "crystalline", "purified"].includes(lower);

      const sellMultMap = {
        perfect: 24,
        treasured: 15,
        lunar: 14,
        voidtorn: 11,
        mutated: 9,
        cosmic: 6,
        crystalline: 4,
        iridescent: 3.5,
        irradiated: 2.5,
        scorching: 2,
        glowing: 1.6,
        pure: 1.35,
        shiny: 1.2,
      };

      modifiers.push({
        id: slugify(name),
        name,
        color: colorMatch ? colorMatch[1] : "#94a3b8",
        stats,
        riderStrength,
        chanceText: chanceRaw,
        isLimited,
        isSpecialSource,
        ...(sellMultMap[lower] ? { sellMultiplier: sellMultMap[lower] } : {}),
        wikiUrl: `${WIKI_BASE}/Modifiers`,
      });
    }
  }

  return {
    ores,
    modifiers,
    rarityRiders: {
      common: 0.005,
      uncommon: 0.0075,
      rare: 0.0125,
      epic: 0.02,
      legendary: 0.03,
      mythic: 0.05,
      exotic: 0.08,
    },
    slotTiers: {
      free: { common: 1, uncommon: 1, rare: 1, epic: 1, legendary: 1, mythic: 0, exotic: 0 },
      freeAndCash: { common: 2, uncommon: 2, rare: 2, epic: 2, legendary: 2, mythic: 1, exotic: 0 },
      full: { common: 3, uncommon: 3, rare: 3, epic: 3, legendary: 3, mythic: 2, exotic: 1 },
    },
  };
}

function parseRunes(wiki) {
  const start = wiki.search(/==\s*All Runes\s*==/i);
  if (start === -1) return [];
  const end = wiki.indexOf("|}", start);
  const table = wiki.slice(start, end);
  const rows = table.split(/\n\|-\s*\n/).slice(1);
  const runes = [];

  for (const row of rows) {
    const cells = row
      .split(/\n\s*\|\s*/)
      .map((c) => c.replace(/^\|/, "").trim())
      .filter(Boolean);
    if (cells.length < 3) continue;
    const name = cleanWikiText(cells[0]).replace(/^\|\s*/, "").trim();
    if (!name || name.startsWith("!")) continue;
    const colorMatch = cells[0].match(/color:\s*(#[0-9a-fA-F]{3,8})/);
    const desc = cleanWikiText(cells[2]);
    const loc = cleanWikiText(cells[3] || "");

    const boosts = {};
    const flatStats = {};
    let condition = "utility";
    let disablesModifiers = false;
    let walkspeedToSpeedPct;
    let jumpToModBoostPct;
    let equalizesSpeed = false;
    let digCritAvgMult;

    const lower = name.toLowerCase();
    if (lower === "abyssal") {
      boosts.luck = 0.2;
      condition = "night";
    } else if (lower === "sunblessed") {
      boosts.luck = 0.2;
      condition = "sunlight";
    } else if (lower === "solitude") {
      boosts.luck = 0.2;
      condition = "alone";
    } else if (lower === "veteran") {
      boosts.luck = 0.25;
      condition = "mastered_region";
    } else if (lower === "purity") {
      boosts.luck = 1.0;
      disablesModifiers = true;
      condition = "always";
    } else if (lower === "mountain climber") {
      flatStats.walkspeed = 3;
      condition = "always";
    } else if (lower === "speed i") {
      flatStats.walkspeed = 2;
      condition = "always";
    } else if (lower === "summit seeker") {
      walkspeedToSpeedPct = 5;
      condition = "always";
    } else if (lower === "bunny") {
      jumpToModBoostPct = 5;
      condition = "always";
    } else if (lower === "equalizer") {
      equalizesSpeed = true;
      condition = "always";
    } else if (lower === "critical i" || lower === "critical ii") {
      digCritAvgMult = 1.2;
      condition = "always";
    }

    runes.push({
      id: slugify(name),
      name,
      color: colorMatch ? colorMatch[1] : "#94a3b8",
      description: desc,
      location: loc,
      boosts,
      flatStats,
      condition,
      ...(disablesModifiers ? { disablesModifiers } : {}),
      ...(walkspeedToSpeedPct ? { walkspeedToSpeedPct } : {}),
      ...(jumpToModBoostPct ? { jumpToModBoostPct } : {}),
      ...(equalizesSpeed ? { equalizesSpeed } : {}),
      ...(digCritAvgMult ? { digCritAvgMult } : {}),
      wikiUrl: `${WIKI_BASE}/Runes`,
    });
  }
  return runes;
}

function parseTrinkets(wiki) {
  const start = wiki.search(/==\s*List of Trinkets\s*==/i);
  if (start === -1) return [];
  const end = wiki.indexOf("|}", start);
  const table = wiki.slice(start, end);
  const rows = table.split(/\n\|-\s*\n/).slice(1);
  const trinkets = [];

  for (const row of rows) {
    const cells = row
      .split(/\n\|\s*/)
      .map((c) => c.replace(/^\|/, "").trim())
      .filter(Boolean);
    if (cells.length < 3) continue;
    const name = cleanWikiText(cells[0]).replace(/^\|\s*/, "").trim();
    if (!name || name.startsWith("!")) continue;
    const colorMatch = cells[0].match(/color:\s*(#[0-9a-fA-F]{3,8})/);
    const altMatch = cells[1].match(/alt=([^|\]]+)/i);
    const perkText = altMatch ? altMatch[1].trim() : cleanWikiText(cells[1]);
    const obtainment = cleanWikiText(cells[2]);
    const location = cleanWikiText(cells[3] || "");

    const entry = {
      id: slugify(name),
      name,
      color: colorMatch ? colorMatch[1] : "#f59e0b",
      perkText,
      obtainment,
      location,
      isLimited: /candy|halloween/i.test(obtainment + location),
      wikiUrl: `${WIKI_BASE}/Trinkets`,
    };

    const lower = name.toLowerCase();
    if (lower.includes("nomad")) {
      entry.boosts = { luck: 0.9 }; // +15% * 6 deposits = +90% additive luck
    } else if (lower.includes("embalmer")) {
      entry.boosts = { sell_boost: 1.0 }; // up to +100% sell boost
    } else if (lower.includes("senet")) {
      entry.avgLuckMultiplier = 1.5; // rolls 0.5x to 3x
    } else if (lower.includes("beach umbrella")) {
      entry.flatLuckEstimate = 250; // +25 base luck per modified item panned (~10 modified items)
    } else if (lower.includes("mass reactor")) {
      entry.flatLuckEstimate = 250; // +25 base luck per excess ore destroyed
    }

    trinkets.push(entry);
  }
  return trinkets;
}

function parsePotions(wiki) {
  const potions = [];
  const sectionRegex = /==\s*([^=\n]+?)\s*==\s*([\s\S]*?)(?=\n==[^=]|$)/g;
  let sm;
  while ((sm = sectionRegex.exec(wiki)) !== null) {
    const vendor = cleanWikiText(sm[1]);
    const body = sm[2];
    if (!body.includes("{|")) continue;
    const tableMatch = body.match(/\{\|[\s\S]*?\|\}/);
    if (!tableMatch) continue;

    const rows = tableMatch[0].split(/\n\|-\s*\n/).slice(1);
    for (const row of rows) {
      const cells = row
        .split(/\n\|\s*/)
        .map((c) => c.replace(/^\|/, "").trim())
        .filter(Boolean);
      if (cells.length < 3) continue;
      const name = cleanWikiText(cells[0]).replace(/^\|\s*/, "").trim();
      if (!name || name.startsWith("!")) continue;
      const costRaw = cells[1];
      const costText = cleanWikiText(costRaw);
      const effectRaw = cells[2];
      const effectText = cleanWikiText(effectRaw);

      const durMatch = effectText.match(/\((\d+)\s*min/i);
      const durationMinutes = durMatch ? parseNumber(durMatch[1], 10) : 10;

      const flatStats = {};
      const boosts = {};

      // Parse each effect piece: "+500 Luck", "+20% Dig Speed", "+100% Sell Boost"
      const parts = effectText.replace(/\(\d+\s*min[^)]*\)/gi, "").split(",");
      for (const part of parts) {
        const em = part.trim().match(/([+-]?\d+(?:\.\d+)?)\s*(%?)\s+([A-Za-z ]+)/);
        if (!em) continue;
        const val = parseNumber(em[1], 0);
        const isPct = em[2] === "%";
        const key = normalizeStatKey(em[3]);
        if (!key) continue;
        // Per Stat Systems Guide: Potion raw points (+500 Luck, +75 Dig Str, +250 Inv) are Flats;
        // % potions (+100% Sell Boost, +20% Dig Speed, +30% Size Boost, +100% Mod Boost) are Flat percentage points or Boosts!
        // Note: In Prospecting!, +100% Sell Boost / +20% Modifier Boost / +30% Size Boost on potions add to Flats on % stats OR Boosts.
        // Specifically: on % stats like Sell/Size/Modifier/Speed, +30% adds +30 to Flats (or +0.30 to Boosts).
        // Let's keep flat numeric stats in flatStats, and % potion effects cleanly in flatStats for % stats EXCEPT Merchant's Potion (+1.00 Boost)
        if (isPct) {
          if (key === "sell_boost" && Math.abs(val) >= 100) {
            boosts[key] = (boosts[key] || 0) + val / 100;
          } else {
            flatStats[key] = (flatStats[key] || 0) + val;
          }
        } else {
          flatStats[key] = (flatStats[key] || 0) + val;
        }
      }

      const cashMatch = costRaw.match(/\{\{\$\|([^}]+)\}\}/);
      const shardMatch = costRaw.match(/\{\{Meteor Shards\|([^}]+)\}\}/);

      potions.push({
        id: slugify(name),
        name,
        vendor,
        costText,
        ...(cashMatch ? { priceCash: parseNumber(cashMatch[1]) } : {}),
        ...(shardMatch ? { priceShards: parseNumber(shardMatch[1]) } : {}),
        durationMinutes,
        effectText,
        flatStats,
        boosts,
        wikiUrl: `${WIKI_BASE}/Potions`,
      });
    }
  }
  return potions;
}

function buildTotemsAndPermanentBuffs() {
  // Grounded directly in Stat Systems Guide, Shard Merchant, Permanent Buffs, and MVP Miraheze pages
  const totems = [
    {
      id: "luck-totem",
      name: "Luck Totem",
      costText: "300 Meteor Shards",
      description: "+1.0x additive Luck Multiplier for nearby players (30 min).",
      boosts: { luck: 1.0 },
    },
    {
      id: "strength-totem",
      name: "Strength Totem",
      costText: "180 Meteor Shards",
      description: "+1.0x Dig Strength & +1.0x Shake Strength Multiplier (30 min).",
      boosts: { dig_strength: 1.0, shake_strength: 1.0 },
    },
    {
      id: "luminant-totem",
      name: "Luminant Totem",
      costText: "Special / Merchant",
      description: "+0.50x Capacity Multiplier, +50 Base Shake Speed & +50 Base Dig Speed.",
      boosts: { capacity: 0.5 },
      flatStats: { dig_speed: 50, shake_speed: 50 },
    },
    {
      id: "friendship-totem",
      name: "Friendship Totem",
      costText: "Event / Shop",
      description: "+0.2x Luck Multiplier base + 0.2x per player in range (up to +5.2x with 20 players).",
      boosts: {},
      perNearbyPlayerLuck: 0.2,
    },
  ];

  const permanentBuffs = [
    {
      id: "traders-recommendation",
      name: "Trader's Recommendation",
      source: "Rubble Creek Trader (Special Order 2 & 3)",
      description: "+20% permanent Sell Boost.",
      flatStats: {},
      boosts: { sell_boost: 0.2 },
    },
    {
      id: "lighthouse-blessing",
      name: "Lighthouse Blessing",
      source: "Sunset Beach Lightkeeper Quest",
      description: "+3 permanent Flat Luck.",
      flatStats: { luck: 3 },
      boosts: {},
    },
    {
      id: "ancient-blessing",
      name: "Ancient Blessing",
      source: "Crystal Caverns Waterfall NPC",
      description: "+5 permanent Flat Luck.",
      flatStats: { luck: 5 },
      boosts: {},
    },
    {
      id: "blessing-of-the-spirits",
      name: "Blessing of the Spirits",
      source: "Deeproot Spring Druid Quest",
      description: "+50 permanent Flat Luck.",
      flatStats: { luck: 50 },
      boosts: {},
    },
    {
      id: "daily-login-experience",
      name: "Daily Login Experience (10 Days)",
      source: "Daily Login Bonus",
      description: "+15 permanent Flat Luck (3 Experience points × +5 Luck).",
      flatStats: { luck: 15 },
      boosts: {},
    },
    {
      id: "mvp-prospector",
      name: "MVP: Prospector",
      source: "Weekly MVP Vote",
      description: "+20% Buffed Luck Multiplier.",
      flatStats: {},
      boosts: { luck: 0.2 },
      isMvp: true,
    },
    {
      id: "mvp-economist",
      name: "MVP: Economist",
      source: "Weekly MVP Vote",
      description: "+30% More Cash from selling (+0.30 Sell Boost) & 10% Shop Discount.",
      flatStats: {},
      boosts: { sell_boost: 0.3 },
      isMvp: true,
    },
    {
      id: "mvp-event-planner",
      name: "MVP: Event Planner",
      source: "Weekly MVP Vote",
      description: "Events spawn every 20 min; +5% Friend Luck (+0.05 Luck).",
      flatStats: {},
      boosts: { luck: 0.05 },
      isMvp: true,
    },
  ];

  return { totems, permanentBuffs };
}

async function fetchPages(titles) {
  const map = {};
  for (let i = 0; i < titles.length; i += 6) {
    const batch = titles.slice(i, i + 6);
    const url = `${API_BASE}?action=query&prop=revisions&rvprop=content&rvslots=main&formatversion=2&format=json&titles=${encodeURIComponent(batch.join("|"))}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "ProspectingBuildOptimizer/2.0 (Miraheze Sync)" },
    });
    if (!res.ok) {
      throw new Error(`Miraheze API HTTP ${res.status} for batch: ${batch.join(", ")}`);
    }
    const json = await res.json();
    for (const p of json.query?.pages || []) {
      map[p.title] = p.revisions?.[0]?.slots?.main?.content || "";
    }
  }
  return map;
}

async function main() {
  console.log("Fetching live wikitext from https://prospecting.miraheze.org/w/api.php ...");
  const pages = await fetchPages(PAGES_TO_FETCH);

  const pans = parsePans(pages["Pans"] || "");
  const shovels = parseShovels(pages["Shovels"] || "");
  const equipment = parseEquipment(pages["Equipment"] || "");
  const { panEnchants, shovelEnchants } = parseEnchants(pages["Enchanting"] || "");
  const equipmentMutations = parseMutations(pages["Mutations"] || "");
  const museum = parseMuseum(pages["Museum"] || "");
  const runes = parseRunes(pages["Runes"] || "");
  const trinkets = parseTrinkets(pages["Trinkets"] || "");
  const potions = parsePotions(pages["Potions"] || "");
  const { totems, permanentBuffs } = buildTotemsAndPermanentBuffs();
  const mineralDetails = parseMineralDetails(pages["Minerals"] || "");
  const blueprintDetails = parseBlueprintDetails(pages["Blueprint"] || "");
  const modifierGuides = parseModifierGuides(pages["Modifiers"] || "");

  enrichProgressionAreas({
    pans,
    shovels,
    equipment,
    museumOres: museum.ores,
    museumModifiers: museum.modifiers,
    equipmentMutations,
    runes,
    trinkets,
    permanentBuffs,
    mineralDetails,
    blueprintDetails,
    modifierGuides,
  });

  const dataset = {
    syncedAt: new Date().toISOString(),
    sourceUrl: "https://prospecting.miraheze.org",
    pagesCount: PAGES_TO_FETCH.length,
    pans,
    shovels,
    equipment,
    panEnchants,
    shovelEnchants,
    equipmentMutations,
    museumOres: museum.ores,
    museumModifiers: museum.modifiers,
    museumRarityRiders: museum.rarityRiders,
    museumSlotTiers: museum.slotTiers,
    runes,
    trinkets,
    potions,
    totems,
    permanentBuffs,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(dataset, null, 2), "utf8");

  console.log("Miraheze sync complete! Summary:");
  console.log(`  - Pans:                ${pans.length} (${pans.filter((x) => x.isLimited).length} limited)`);
  console.log(`  - Shovels:             ${shovels.length} (${shovels.filter((x) => x.isLimited).length} limited)`);
  console.log(`  - Equipment:           ${equipment.length} (${equipment.filter((x) => x.slot === "ring").length} rings, ${equipment.filter((x) => x.slot === "necklace").length} necklaces, ${equipment.filter((x) => x.slot === "charm").length} charms)`);
  console.log(`  - Pan Enchants:        ${panEnchants.length}`);
  console.log(`  - Shovel Enchants:     ${shovelEnchants.length}`);
  console.log(`  - Equipment Mutations: ${equipmentMutations.length}`);
  console.log(`  - Museum Ores:         ${museum.ores.length}`);
  console.log(`  - Museum Modifiers:    ${museum.modifiers.length}`);
  console.log(`  - Runes:               ${runes.length}`);
  console.log(`  - Trinkets:            ${trinkets.length}`);
  console.log(`  - Potions:             ${potions.length}`);
  console.log(`  - Totems & Perm Buffs: ${totems.length} totems, ${permanentBuffs.length} perm buffs`);
  console.log(`Saved to: ${OUT_FILE}`);
}

main().catch((err) => {
  console.error("Sync failed:", err);
  process.exit(1);
});
