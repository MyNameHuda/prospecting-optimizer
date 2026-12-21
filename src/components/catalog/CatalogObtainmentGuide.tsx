"use client";

import { memo, useEffect, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  Hammer,
  MapPin,
  ScrollText,
  Sliders,
  Sparkles,
  X,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { RarityBadge } from "@/components/ui/Badges";
import type {
  EquipmentData,
  EquipmentMutationData,
  Locale,
  MuseumModifierData,
  MuseumOreData,
  PanData,
  PanEnchantData,
  PermanentBuffData,
  PotionData,
  RuneData,
  ShovelData,
  ShovelEnchantData,
  TotemData,
  TrinketData,
} from "@/types/optimizer";
import { AREA_META_BY_ID } from "@/lib/areas";
import { formatCash } from "@/lib/utils";

export type CatalogGuideTab =
  | "equipment"
  | "pans"
  | "shovels"
  | "panEnchants"
  | "shovelEnchants"
  | "mutations"
  | "museumOres"
  | "museumMods"
  | "runesTrinkets"
  | "potionsBuffs";

export type CatalogGuideItem =
  | { kind: "equipment"; data: EquipmentData }
  | { kind: "pan"; data: PanData }
  | { kind: "shovel"; data: ShovelData }
  | { kind: "panEnchant"; data: PanEnchantData }
  | { kind: "shovelEnchant"; data: ShovelEnchantData }
  | { kind: "mutation"; data: EquipmentMutationData }
  | { kind: "museumOre"; data: MuseumOreData }
  | { kind: "museumMod"; data: MuseumModifierData }
  | { kind: "rune"; data: RuneData }
  | { kind: "trinket"; data: TrinketData }
  | { kind: "potion"; data: PotionData }
  | { kind: "totem"; data: TotemData }
  | { kind: "permBuff"; data: PermanentBuffData };

const CATEGORY_GUIDES: Record<
  CatalogGuideTab,
  {
    title: { en: string; id: string };
    summary: { en: string; id: string };
    steps: { en: string[]; id: string[] };
  }
> = {
  equipment: {
    title: {
      en: "How to Obtain Equipment (Rings, Necklaces & Charms)",
      id: "Panduan Cara Mendapatkan Equipment (Ring, Necklace & Charm)",
    },
    summary: {
      en: "Crafted at the Blacksmith Anvil using mined minerals + Cash. High-tier items require unlocking a Blueprint first.",
      id: "Dibuat di Blacksmith Crafting Anvil memakai mineral hasil tambang + Cash. Item tier tinggi wajib membuka Blueprint terlebih dahulu.",
    },
    steps: {
      en: [
        "Unlock Blueprint first (if marked Blueprint): complete the NPC quest, open Pharaoh's Tomb chests, or buy from seasonal Event shops.",
        "Mine all required recipe minerals from their deposit areas — tap 'How to Get' on any card below to see exact spawn spots for every ingredient.",
        "Craft at the Blacksmith Anvil, merge to 6★ at the Magma Forge (Magma Furnace), and optionally roll Mutations at Frozen Peak.",
      ],
      id: [
        "Buka Blueprint lebih dulu (jika bertanda Blueprint): selesaikan quest NPC, buka peti Pharaoh's Tomb, atau beli di toko Event.",
        "Tambang seluruh mineral bahan resep dari area depositnya — klik tombol 'Cara Dapat' pada kartu mana pun untuk melihat lokasi tepat setiap bahan.",
        "Buat di Blacksmith Crafting Anvil, tingkatkan ke 6★ di Magma Forge (Magma Furnace), lalu reroll Mutasi di Frozen Peak.",
      ],
    },
  },
  pans: {
    title: {
      en: "How to Obtain Pans",
      id: "Panduan Cara Mendapatkan Pan",
    },
    summary: {
      en: "Purchased at each area's shop as you progress from Rubble Creek (Starter) to Lifespring Oasis (Endgame).",
      id: "Dibeli langsung di toko masing-masing area seiring progres dari Rubble Creek (Pemula) hingga Lifespring Oasis (Endgame).",
    },
    steps: {
      en: [
        "Rusty Pan is given free when you join. Follow progression quests (Level 15 Crystal Caverns, Level 20 Caldera, Fire Protection, Icebreaker, etc.) to enter deeper areas.",
        "Buy Pans using Cash at the vendor listed in each Pan's Location column (Galactic Pan is bought inside The Void rift).",
        "Limited Pans (Pumpkin, Gingerbread, Rose) are purchased with seasonal event currencies (Candy, Ornaments, Heart Crystals).",
      ],
      id: [
        "Rusty Pan diberikan gratis saat baru masuk game. Ikuti quest progres (Lv.15 Crystal Caverns, Lv.20 Caldera, Fire Protection, Icebreaker, dll.) untuk membuka area lanjutan.",
        "Beli Pan memakai Cash di lokasi toko yang tertera pada setiap Pan (Galactic Pan dibeli di dalam rift The Void).",
        "Pan Limited (Pumpkin, Gingerbread, Rose) dibeli menggunakan mata uang event musiman (Candy, Ornaments, Heart Crystals).",
      ],
    },
  },
  shovels: {
    title: {
      en: "How to Obtain Shovels",
      id: "Panduan Cara Mendapatkan Shovel",
    },
    summary: {
      en: "Upgrading Shovels increases Dig Strength and Toughness (T1–T11), required to dig deposits in harder regions.",
      id: "Upgrade Shovel menaikkan Dig Strength dan Toughness (T1–T11) yang menjadi syarat wajib menggali deposit di area lebih sulit.",
    },
    steps: {
      en: [
        "Rusty Shovel (T1) is free at start. Upgrade sequentially at Rubble Creek Sands → Fortune River → Crystal Caverns → Caldera → Frozen Peak → Abyssal → Marsh → Meteor Valley → Oasis.",
        "Important gate: Lifetouched Shovel (Deeproot Spring) is required alongside Level 30 to unlock Rotwood Swamp.",
        "Tap 'How to Get' on any Shovel to check its exact area, unlock quest, Toughness rating, and cost.",
      ],
      id: [
        "Rusty Shovel (T1) gratis di awal. Upgrade bertahap dari Rubble Creek Sands → Fortune River → Crystal Caverns → Caldera → Frozen Peak → Abyssal → Marsh → Meteor Valley → Oasis.",
        "Syarat penting: Lifetouched Shovel (Deeproot Spring) + Level 30 dibutuhkan untuk membuka portal Rotwood Swamp.",
        "Klik 'Cara Dapat' pada Shovel mana pun untuk melihat area tepat, syarat buka, Toughness, dan harganya.",
      ],
    },
  },
  panEnchants: {
    title: {
      en: "How to Obtain Pan Enchants",
      id: "Panduan Cara Mendapatkan Pan Enchant",
    },
    summary: {
      en: "Unlock Pan Enchanting via the Archaeologist quest in Fortune River, then roll enchants with Aurorite, Aetherite, Aetherium, or Enchant Books.",
      id: "Buka sistem Pan Enchant lewat quest Archaeologist di Fortune River, lalu roll enchant memakai Aurorite, Aetherite, Aetherium, atau Enchant Book.",
    },
    steps: {
      en: [
        "Talk to the Archaeologist NPC in Fortune River to unlock Pan Enchanting.",
        "Use Aurorite (early), Aetherite (mid), or Aetherium (Meteor Valley / Desert) to roll enchants — rarer stones unlock stronger enchants.",
        "Enchants marked 'Book' can also be guaranteed directly using their dedicated Enchant Book.",
      ],
      id: [
        "Temui NPC Archaeologist di Fortune River untuk membuka fitur Pan Enchanting.",
        "Gunakan batu Aurorite (awal), Aetherite (menengah), atau Aetherium (Meteor Valley / Desert) untuk roll enchant — batu lebih langka membuka enchant lebih kuat.",
        "Enchant bertanda 'Book' bisa langsung dipasang pasti tanpa RNG menggunakan Enchant Book khusus.",
      ],
    },
  },
  shovelEnchants: {
    title: {
      en: "How to Obtain Shovel Enchants",
      id: "Panduan Cara Mendapatkan Shovel Enchant",
    },
    summary: {
      en: "Unlock Shovel Enchanting via the Botanist quest in Azuralite Oasis (Crystal Caverns), then roll with Aetherite or Aetherium.",
      id: "Buka Shovel Enchant lewat quest Botanist di Azuralite Oasis (Crystal Caverns), lalu roll menggunakan Aetherite atau Aetherium.",
    },
    steps: {
      en: [
        "Reach Level 15 to enter Crystal Caverns and complete the Botanist side quest inside Azuralite Oasis.",
        "Use Aetherite or Aetherium to roll Shovel Enchants.",
        "Enchants labeled 'Seed of Light' stay locked until you complete the Seed of Light progression requirement.",
      ],
      id: [
        "Capai Level 15 untuk masuk Crystal Caverns dan selesaikan quest sampingan Botanist di Azuralite Oasis.",
        "Gunakan Aetherite atau Aetherium untuk me-roll Shovel Enchant.",
        "Enchant bertanda 'Seed of Light' baru bisa muncul setelah kamu membuka progres Seed of Light.",
      ],
    },
  },
  mutations: {
    title: {
      en: "How to Obtain Equipment Mutations",
      id: "Panduan Cara Mendapatkan Equipment Mutation",
    },
    summary: {
      en: "Mutations can roll naturally when crafting or be rerolled at the Mutation Forge in Frozen Peak using catalysts.",
      id: "Mutasi bisa muncul acak saat crafting atau di-reroll di Mutation Forge (Frozen Peak) menggunakan mineral Catalyst.",
    },
    steps: {
      en: [
        "Unlock Frozen Peak (Stage 6) and complete the Fallen Artificer quest to access the Mutation Forge.",
        "Feed 1–15 copies of the equipment's Catalyst mineral to boost rare roll odds (Prismatic reaches up to 8% at 15 catalysts).",
        "Special catalysts guarantee specific mutations: Diamond Catalyst, Prismatic Catalyst, Festive Catalyst, and Scarab Catalyst (the ONLY way to obtain Sunforged).",
      ],
      id: [
        "Buka Frozen Peak (Area 6) dan selesaikan quest Fallen Artificer untuk mengakses Mutation Forge.",
        "Masukkan 1–15 mineral Catalyst milik equipment tersebut untuk menaikkan peluang mutasi langka (Prismatic hingga 8% pada 15 catalyst).",
        "Catalyst khusus menjamin mutasi tertentu: Diamond Catalyst, Prismatic Catalyst, Festive Catalyst, dan Scarab Catalyst (SATU-SATUNYA cara mendapat Sunforged).",
      ],
    },
  },
  museumOres: {
    title: {
      en: "How to Obtain Minerals & Activate 100% Museum Bonus",
      id: "Panduan Cara Mendapatkan Mineral & Bonus Museum 100%",
    },
    summary: {
      en: "Pan minerals from their exact spawn deposits, then donate specimens meeting the Min Weight Gate (kg) to your Museum pedestals.",
      id: "Dulang mineral di lokasi deposit spesifiknya, lalu donasikan spesimen yang memenuhi batas berat minimal (Min Weight kg) ke pedestal Museum.",
    },
    steps: {
      en: [
        "Check the Spawn Locations column (or tap 'How to Get') to see every deposit where a mineral drops and its area Toughness.",
        "To claim the full Museum boost listed, your donated specimen must meet or exceed the Min Weight Gate (kg) — stack Size Boost to mine heavier ores!",
        "Pair each Museum ore with a high-tier Modifier (like Cosmic, Perfect, Treasured, or Entombed) for extra rarity-scaled rider bonuses.",
      ],
      id: [
        "Cek kolom Lokasi Deposit (atau klik 'Cara Dapat') untuk melihat semua spot tempat mineral tersebut muncul beserta syarat Toughness areanya.",
        "Agar bonus Museum aktif 100%, berat mineral yang didonasikan harus mencapai batas Min Weight (kg) — naikkan Size Boost supaya mineral lebih berat!",
        "Pasangkan mineral Museum dengan Modifier tinggi (Cosmic, Perfect, Treasured, atau Entombed) untuk tambahan bonus stat ekstra.",
      ],
    },
  },
  museumMods: {
    title: {
      en: "How to Obtain Mineral Modifiers",
      id: "Panduan Cara Mendapatkan Modifier Mineral",
    },
    summary: {
      en: "Most modifiers appear randomly while panning (scaled by Modifier Boost), while special modifiers drop only from Chests, The Void, Pharaoh's Tomb, or Nighttime.",
      id: "Sebagian besar modifier muncul acak saat panning (dinaikkan oleh Modifier Boost), sedangkan modifier spesial hanya keluar dari Peti Harta, The Void, Pharaoh's Tomb, atau Malam hari.",
    },
    steps: {
      en: [
        "Boost your Modifier Boost stat to dramatically increase both modified ore frequency (Job 1) and rare modifier odds (Job 2).",
        "Special sources: Treasured = 100% from Treasure Chests; Voidtorn = The Void / Galactic gear / Voidtouched enchant; Entombed = Pharaoh's Tomb Veins only; Lunar = Nighttime only.",
        "Tap 'How to Get' on any modifier card to inspect exact drop rate, required tools/locations, and Museum rider bonus.",
      ],
      id: [
        "Tingkatkan stat Modifier Boost untuk mendongkrak rasio ore bermodifier (Job 1) sekaligus peluang modifier langka (Job 2).",
        "Sumber spesial: Treasured = 100% dari Treasure Chest; Voidtorn = The Void / gear Galactic / enchant Voidtouched; Entombed = khusus Pharaoh's Tomb Veins; Lunar = khusus malam hari.",
        "Klik 'Cara Dapat' pada kartu modifier mana pun untuk melihat peluang tepat, alat/lokasi khusus, dan bonus Museum-nya.",
      ],
    },
  },
  runesTrinkets: {
    title: {
      en: "How to Obtain Runes & Pan Trinkets",
      id: "Panduan Cara Mendapatkan Rune & Pan Trinket",
    },
    summary: {
      en: "Runes are hidden across map landmarks or granted by NPC quests (up to 5 slots at Levels 1/10/20/30/40). Trinkets come from NPC quests, Pharaoh's Tomb, or Mastery 5 milestones.",
      id: "Rune tersembunyi di titik peta tertentu atau dari quest NPC (terbuka hingga 5 slot pada Level 1/10/20/30/40). Trinket didapat dari quest NPC, Pharaoh's Tomb, atau Mastery Level 5.",
    },
    steps: {
      en: [
        "Equip up to 5 Runes simultaneously as your character levels up (Levels 1, 10, 20, 30, and 40).",
        "Follow each Rune's exact map landmark directions — tap 'How to Get' on any Rune or Trinket card for full steps.",
        "Key Trinkets: Golden Chalice (Treasure Mastery 5 in Delta), Duplicator (Crafting Mastery 5 in Meteor Valley), Mass Reactor (Going Nuclear quest), and 3 Tomb Trinkets inside Pharaoh's Tomb.",
      ],
      id: [
        "Kamu bisa memasang hingga 5 Rune sekaligus seiring kenaikan Level karakter (Level 1, 10, 20, 30, dan 40).",
        "Ikuti petunjuk lokasi peta tiap Rune — klik 'Cara Dapat' pada kartu Rune atau Trinket mana pun untuk panduan lengkap.",
        "Trinket penting: Golden Chalice (Treasure Mastery 5 di Delta), Duplicator (Crafting Mastery 5 di Meteor Valley), Mass Reactor (quest Going Nuclear), dan 3 Trinket di Pharaoh's Tomb.",
      ],
    },
  },
  potionsBuffs: {
    title: {
      en: "How to Obtain Potions, Totems & Permanent Buffs",
      id: "Panduan Cara Mendapatkan Potion, Totem & Permanent Buff",
    },
    summary: {
      en: "Potions are bought from Alchemists/Merchants (Cash or Meteor Shards), Totems from Shard Merchant/Events, and Permanent Buffs from one-time NPC quests or Weekly MVP.",
      id: "Potion dibeli di vendor Alchemist/Merchant (Cash atau Meteor Shards), Totem dari Shard Merchant/Event, dan Permanent Buff dari quest NPC permanen atau Weekly MVP.",
    },
    steps: {
      en: [
        "Potions: Visit Fortune River Town Alchemist, Shady Merchant (Delta), or regional Alchemists using Cash or Meteor Shards.",
        "Totems: Buy Luck Totem (300 Shards) & Strength Totem (180 Shards) from the Shard Merchant in Fortune River; place them near your panning spot.",
        "Permanent Buffs: Complete Trader (Rubble Creek), Lightkeeper (Sunset Beach), Waterfall NPC (Crystal Caverns), Druid (Deeproot Spring), plus 10-Day Daily Login and Weekly MVP.",
      ],
      id: [
        "Potion: Kunjungi Fortune River Town Alchemist, Shady Merchant (Delta), atau Alchemist regional memakai Cash maupun Meteor Shards.",
        "Totem: Beli Luck Totem (300 Shards) & Strength Totem (180 Shards) di Shard Merchant Fortune River, lalu pasang di spot farming-mu.",
        "Permanent Buff: Selesaikan quest Trader (Rubble Creek), Lightkeeper (Sunset Beach), NPC Waterfall (Crystal Caverns), Druid (Deeproot Spring), Daily Login 10 hari, dan Weekly MVP.",
      ],
    },
  },
};

export const CategoryObtainmentBanner = memo(function CategoryObtainmentBanner({
  tab,
  locale,
}: {
  tab: CatalogGuideTab;
  locale: Locale;
}) {
  const [expanded, setExpanded] = useState(false);
  const guide = CATEGORY_GUIDES[tab];

  return (
    <div className="rounded-xl border border-[#e5a93b]/35 bg-[#171510] px-3.5 py-3 sm:px-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#e5a93b]/15 text-[#e5a93b]">
            <BookOpen className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-xs font-bold text-[#f4f6fa] sm:text-sm">
              {guide.title[locale]}
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-[#b9b09c]">
              {guide.summary[locale]}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-[#3b3324] bg-[#241f15] px-2.5 py-1 text-[11px] font-semibold text-[#e5a93b] transition hover:border-[#e5a93b] sm:min-h-0"
        >
          {expanded
            ? locale === "id"
              ? "Tutup"
              : "Hide"
            : locale === "id"
              ? "Lihat Langkah"
              : "View Steps"}
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {expanded && (
        <ol className="mt-3 space-y-2 border-t border-[#2d261a] pt-3 text-xs text-[#d8ccb5]">
          {guide.steps[locale].map((step, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#e5a93b] font-mono text-[10px] font-bold text-[#0b0d12]">
                {i + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
});

export const ItemObtainmentModal = memo(function ItemObtainmentModal({
  item,
  locale,
  onClose,
}: {
  item: CatalogGuideItem | null;
  locale: Locale;
  onClose: () => void;
}) {
  const isId = locale === "id";

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  if (!item) return null;

  // Build title, subtitle, optimizer pin link, wiki link, and structured steps per item kind
  let title = "";
  let badge = "";
  let priceText: string | null = null;
  let wikiUrl: string | undefined;
  let pinHref: string | null = null;
  let rarity: EquipmentData["rarity"] | undefined;
  let areaBadge: string | null = null;

  const steps: { title: string; body: string; chips?: string[] }[] = [];

  if (item.kind === "equipment") {
    const eq = item.data;
    title = eq.name;
    badge = eq.slot.toUpperCase();
    rarity = eq.rarity;
    priceText = formatCash(eq.price, eq.currency);
    wikiUrl = eq.wikiUrl;
    pinHref = `/?mode=autofill&pinType=${eq.slot}&pinId=${eq.id}`;
    const minArea = eq.minAreaId ? AREA_META_BY_ID[eq.minAreaId] : null;
    areaBadge = eq.isLimited
      ? isId
        ? "Event Terbatas"
        : "Limited Event"
      : minArea
        ? minArea.shortName[locale]
        : null;

    if (eq.isLimited) {
      steps.push({
        title: isId ? "Item Event Musiman / Terbatas" : "Limited-Time Event Item",
        body: isId
          ? "Item ini berasal dari event musiman (Halloween / Natal / Musim Panas / Paskah). Cek resep & Blueprint-nya di bawah; hanya tersedia selama event berlangsung atau jika kamu sudah memiliki Blueprint/bahannya."
          : "This item originates from a seasonal event (Halloween / Christmas / Summer / Easter). Check its Blueprint & recipe below; obtainable while the event is active or if you already own its Blueprint/materials.",
      });
    } else if (minArea) {
      steps.push({
        title: isId
          ? `Buka Area Minimal: ${minArea.name.id}`
          : `Minimum Area Required: ${minArea.name.en}`,
        body: isId
          ? `Syarat akses: ${minArea.unlockReq.id} (${minArea.toughnessRange}). Pastikan kamu sudah membuka area asal seluruh bahan resep di bawah.`
          : `Access requirement: ${minArea.unlockReq.en} (${minArea.toughnessRange}). Make sure you have unlocked the deposit areas for all recipe minerals below.`,
      });
    }

    if (eq.requiresBlueprint) {
      const bpArea = eq.blueprintAreaId
        ? AREA_META_BY_ID[eq.blueprintAreaId]?.name[locale]
        : null;
      steps.push({
        title: isId ? "Dapatkan Blueprint Terlebih Dahulu" : "Unlock the Blueprint First",
        body: eq.blueprintGuide
          ? `${eq.blueprintGuide}${bpArea ? ` (${bpArea})` : ""}`
          : isId
            ? "Item ini membutuhkan Blueprint sebelum muncul di menu Blacksmith. Periksa quest NPC atau peti harta di area terkait."
            : "Requires unlocking its Blueprint before appearing in the Blacksmith crafting menu. Check regional NPC quests or treasure chests.",
      });
    }

    if (eq.ingredientSources && eq.ingredientSources.length > 0) {
      steps.push({
        title: isId
          ? `Kumpulkan Bahan Resep (${eq.recipeText})`
          : `Mine Recipe Ingredients (${eq.recipeText})`,
        body: isId
          ? "Lokasi tambang masing-masing mineral bahan sesuai data resmi Miraheze:"
          : "Exact deposit locations for each required mineral from Miraheze:",
        chips: eq.ingredientSources.map(
          (src) =>
            `${src.name}: ${src.locations.length > 0 ? src.locations.slice(0, 4).join(", ") + (src.locations.length > 4 ? ` (+${src.locations.length - 4})` : "") : isId ? "Event / Khusus" : "Event / Special"}`
        ),
      });
    }

    steps.push({
      title: isId
        ? `Crafting di Blacksmith Anvil (${priceText})`
        : `Craft at Blacksmith Anvil (${priceText})`,
      body: isId
        ? `Bawa seluruh mineral ke Blacksmith Crafting Anvil.${eq.catalyst ? ` Catalyst untuk Mutation Forge (Frozen Peak): ${eq.catalyst}.` : ""}${eq.maxCopies === 1 && eq.slot === "ring" ? " Catatan: Cincin ini berstatus 1-Only (maksimal 1 dipakai)." : ""} Bisa di-merge jadi 6★ di Magma Forge.`
        : `Bring all mined minerals to the Blacksmith Crafting Anvil.${eq.catalyst ? ` Mutation Forge (Frozen Peak) Catalyst: ${eq.catalyst}.` : ""}${eq.maxCopies === 1 && eq.slot === "ring" ? " Note: This ring is 1-Only (max 1 equipped)." : ""} Can be merged to 6★ at the Magma Forge.`,
    });
  } else if (item.kind === "pan") {
    const p = item.data;
    title = p.name;
    badge = "PAN";
    priceText = formatCash(p.price, p.currency);
    wikiUrl = p.wikiUrl;
    pinHref = `/?mode=autofill&pinType=pan&pinId=${p.id}`;
    const area = p.areaIds?.[0] ? AREA_META_BY_ID[p.areaIds[0]] : null;
    areaBadge = p.isLimited
      ? isId
        ? "Event Terbatas"
        : "Limited"
      : area?.shortName[locale] ?? (isId ? "Starter" : "Starter");

    if (/upon joining/i.test(p.location)) {
      steps.push({
        title: isId ? "Diberikan Gratis Saat Awal Bermain" : "Free Starter Tool",
        body: isId
          ? "Rusty Pan otomatis ada di inventarismu saat pertama kali bergabung ke game Prospecting!."
          : "Rusty Pan is granted automatically for free the moment you join Prospecting!.",
      });
    } else {
      steps.push({
        title: isId ? `Kunjungi Lokasi: ${p.location}` : `Visit Location: ${p.location}`,
        body: area
          ? isId
            ? `Berada di wilayah ${area.name.id} (Syarat buka: ${area.unlockReq.id} · Toughness ${area.toughnessRange}).`
            : `Located in ${area.name.en} (Unlock: ${area.unlockReq.en} · Toughness ${area.toughnessRange}).`
          : isId
            ? `Beli di toko event/lokasi khusus: ${p.location}.`
            : `Available at event/special vendor: ${p.location}.`,
      });
      steps.push({
        title: isId ? `Beli Seharga ${priceText}` : `Purchase for ${priceText}`,
        body: isId
          ? `Stat dasar: Luck ${p.luck}, Capacity ${p.capacity}, Shake Str ${p.shake_strength}, Shake Spd ${p.shake_speed}%.${p.passiveText ? ` Passive: ${p.passiveText}.` : ""}`
          : `Base stats: Luck ${p.luck}, Capacity ${p.capacity}, Shake Str ${p.shake_strength}, Shake Spd ${p.shake_speed}%.${p.passiveText ? ` Passive: ${p.passiveText}.` : ""}`,
      });
    }
  } else if (item.kind === "shovel") {
    const s = item.data;
    title = s.name;
    badge = `SHOVEL · T${s.toughness}`;
    priceText = formatCash(s.price, s.currency);
    wikiUrl = s.wikiUrl;
    pinHref = `/?mode=autofill&pinType=shovel&pinId=${s.id}`;
    const area = s.areaIds?.[0] ? AREA_META_BY_ID[s.areaIds[0]] : null;
    areaBadge = s.isLimited
      ? isId
        ? "Event Terbatas"
        : "Limited"
      : area?.shortName[locale] ?? (isId ? "Starter" : "Starter");

    if (/upon joining/i.test(s.location)) {
      steps.push({
        title: isId ? "Diberikan Gratis Saat Awal Bermain" : "Free Starter Shovel",
        body: isId
          ? "Rusty Shovel (Toughness 1) otomatis tersedia sejak pertama kali bermain."
          : "Rusty Shovel (Toughness 1) is given free when you first join.",
      });
    } else {
      steps.push({
        title: isId ? `Kunjungi Lokasi: ${s.location}` : `Visit Location: ${s.location}`,
        body: area
          ? isId
            ? `Berada di wilayah ${area.name.id} (Syarat buka: ${area.unlockReq.id} · Toughness area ${area.toughnessRange}).`
            : `Located in ${area.name.en} (Unlock: ${area.unlockReq.en} · Area Toughness ${area.toughnessRange}).`
          : isId
            ? `Beli di lokasi event/khusus: ${s.location}.`
            : `Purchased at event/special location: ${s.location}.`,
      });
      steps.push({
        title: isId ? `Beli Seharga ${priceText}` : `Purchase for ${priceText}`,
        body: isId
          ? `Memberikan Toughness T${s.toughness}, Dig Strength ${s.dig_strength}, dan Dig Speed ${s.dig_speed}%.${s.passiveText ? ` Passive: ${s.passiveText}.` : ""}`
          : `Provides Toughness T${s.toughness}, Dig Strength ${s.dig_strength}, and Dig Speed ${s.dig_speed}%.${s.passiveText ? ` Passive: ${s.passiveText}.` : ""}`,
      });
    }
  } else if (item.kind === "panEnchant") {
    const enc = item.data;
    title = enc.name;
    badge = "PAN ENCHANT";
    wikiUrl = enc.wikiUrl;
    pinHref = `/?mode=autofill&pinType=panEnchant&pinId=${enc.id}`;
    areaBadge = "Fortune River";

    steps.push({
      title: isId ? "Buka Enchanting Altar (Fortune River)" : "Unlock Enchanting Altar (Fortune River)",
      body: isId
        ? "Selesaikan quest dari NPC Archaeologist di Fortune River untuk membuka sistem Pan Enchanting."
        : "Complete the Archaeologist NPC quest in Fortune River to unlock Pan Enchanting.",
    });
    steps.push({
      title: isId ? "Roll dengan Batu Enchant / Enchant Book" : "Roll with Enchant Stones / Book",
      body: isId
        ? `Efek: ${enc.effectsText}.${enc.bookAvailable ? " Enchant Book tersedia untuk langsung memasang enchant ini tanpa RNG!" : " Hanya bisa didapat dari hasil roll batu enchant."}`
        : `Effect: ${enc.effectsText}.${enc.bookAvailable ? " A dedicated Enchant Book is also available to guarantee this enchant without RNG!" : " Obtained by rolling with enchanting stones."}`,
      chips: [
        `Aurorite: ${enc.auroriteChance || "0%"}`,
        `Aetherite: ${enc.aetheriteChance || "0%"}`,
        `Aetherium: ${enc.aetheriumChance || "0%"}`,
        enc.bookAvailable
          ? isId
            ? "Enchant Book: Tersedia"
            : "Enchant Book: Available"
          : isId
            ? "Enchant Book: Tidak ada"
            : "Enchant Book: None",
      ],
    });
  } else if (item.kind === "shovelEnchant") {
    const enc = item.data;
    title = enc.name;
    badge = "SHOVEL ENCHANT";
    wikiUrl = enc.wikiUrl;
    pinHref = `/?mode=autofill&pinType=shovelEnchant&pinId=${enc.id}`;
    areaBadge = "Crystal Caverns";

    steps.push({
      title: isId ? "Buka Shovel Enchanting (Crystal Caverns)" : "Unlock Shovel Enchanting (Crystal Caverns)",
      body: isId
        ? `Capai Level 15, masuk ke Azuralite Oasis (Crystal Caverns), dan selesaikan quest Botanist.${enc.seedOfLightLocked ? " Wajib menyelesaikan progres Seed of Light terlebih dahulu agar enchant ini terbuka!" : ""}`
        : `Reach Level 15, visit Azuralite Oasis (Crystal Caverns), and finish the Botanist quest.${enc.seedOfLightLocked ? " Requires unlocking Seed of Light progression first!" : ""}`,
    });
    steps.push({
      title: isId ? "Peluang Roll Shovel Enchant" : "Shovel Enchant Roll Chances",
      body: `${isId ? "Efek" : "Effect"}: ${enc.effectsText}`,
      chips: [
        `Aetherite: ${enc.aetheriteChance || "0%"}`,
        `Aetherium: ${enc.aetheriumChance || "0%"}`,
        enc.seedOfLightLocked
          ? isId
            ? "Syarat: Seed of Light"
            : "Requires: Seed of Light"
          : isId
            ? "Terbuka Langsung"
            : "Unlocked Immediately",
      ],
    });
  } else if (item.kind === "mutation") {
    const mut = item.data;
    title = mut.name;
    badge = `${mut.universalMultiplier}× MUTATION`;
    wikiUrl = mut.wikiUrl;
    areaBadge = mut.id === "none" ? "Blacksmith" : "Frozen Peak";

    steps.push({
      title: isId ? "Cara Mendapatkan Mutasi Ini" : "How to Obtain This Mutation",
      body: mut.obtainmentGuide || mut.notes,
    });
    steps.push({
      title: isId ? "Efek pada Equipment" : "Equipment Stat Bonus",
      body: isId
        ? `Mengalikan seluruh stat dasar equipment sebesar ${mut.universalMultiplier}×. ${mut.notes}`
        : `Multiplies all base equipment stats by ${mut.universalMultiplier}×. ${mut.notes}`,
    });
  } else if (item.kind === "museumOre") {
    const ore = item.data;
    title = ore.name;
    badge = "MINERAL / MUSEUM ORE";
    rarity = ore.rarity;
    priceText = ore.valuePerKg ? `${formatCash(ore.valuePerKg)}/kg` : null;
    wikiUrl = ore.wikiUrl;
    const firstArea = ore.areaIds?.[0] ? AREA_META_BY_ID[ore.areaIds[0]] : null;
    areaBadge = ore.isLimited
      ? isId
        ? "Event Terbatas"
        : "Limited Event"
      : firstArea?.shortName[locale] ?? null;

    steps.push({
      title: isId ? "Lokasi Deposit Tambang" : "Exact Deposit Spawn Locations",
      body: ore.description
        ? `${ore.description} — ${isId ? "Dulang (panning) di salah satu spot deposit berikut:" : "Pan at any of the following deposits:"}`
        : isId
          ? "Dulang (panning) di salah satu lokasi deposit berikut:"
          : "Pan at any of the following deposit locations:",
      chips:
        ore.locations && ore.locations.length > 0
          ? ore.locations
          : [isId ? "Area Event Musiman" : "Seasonal Event Area"],
    });

    if (ore.areaIds && ore.areaIds.length > 0) {
      steps.push({
        title: isId ? "Wilayah Progres & Syarat Buka" : "Progression Regions & Unlocks",
        body: isId
          ? "Mineral ini dapat ditambang setelah membuka salah satu wilayah berikut:"
          : "This mineral becomes farmable once you unlock any of these regions:",
        chips: ore.areaIds.map((aid) => {
          const m = AREA_META_BY_ID[aid];
          return `${m.shortName[locale]} (${m.toughnessRange})`;
        }),
      });
    }

    const boostStr = Object.entries(ore.boosts)
      .map(
        ([k, v]) =>
          `${v && v > 0 ? "+" : ""}${Math.round((v ?? 0) * 100)}% ${k.replace("_", " ")}`
      )
      .join(", ");
    steps.push({
      title: isId
        ? `Syarat Berat Museum: Min ${ore.minWeightKg} kg`
        : `Museum Min Weight Gate: ${ore.minWeightKg} kg`,
      body: isId
        ? `Donasikan spesimen dengan berat minimal ${ore.minWeightKg} kg ke pedestal Museum untuk mengaktifkan bonus penuh (${boostStr || "—"}). Naikkan stat Size Boost agar peluang mendapat berat di atas ${ore.minWeightKg} kg lebih tinggi.`
        : `Donate a specimen weighing at least ${ore.minWeightKg} kg to a Museum pedestal to receive the full bonus (${boostStr || "—"}). Stack Size Boost to hit ${ore.minWeightKg} kg+ consistently.`,
    });
  } else if (item.kind === "museumMod") {
    const mod = item.data;
    title = mod.name;
    badge = mod.sellMultiplier ? `${mod.sellMultiplier}× MODIFIER` : "MODIFIER";
    wikiUrl = mod.wikiUrl;

    steps.push({
      title: isId ? "Sumber & Peluang Mendapatkan" : "Source & Drop Odds",
      body: mod.obtainmentGuide || `Chance: ${mod.chanceText}`,
    });
    steps.push({
      title: isId ? "Bonus Museum Rider" : "Museum Rider Bonus",
      body:
        mod.stats.length > 0
          ? isId
            ? `Memberikan tambahan ${mod.riderStrength === 2 ? "2× (Double Rider) " : ""}${mod.stats.map((s) => s.replace("_", " ")).join(" + ")} yang skalanya mengikuti rarity mineral di Museum.`
            : `Grants ${mod.riderStrength === 2 ? "2× (Double Rider) " : ""}${mod.stats.map((s) => s.replace("_", " ")).join(" + ")} scaled by the donated ore's rarity tier.`
          : isId
            ? "Modifier ini tidak memberikan tambahan bonus stat Museum."
            : "This modifier does not add a Museum stat rider.",
    });
  } else if (item.kind === "rune") {
    const r = item.data;
    title = r.name;
    badge = "RUNE";
    wikiUrl = r.wikiUrl;
    const area = r.areaIds?.[0] ? AREA_META_BY_ID[r.areaIds[0]] : null;
    areaBadge = area?.shortName[locale] ?? null;

    steps.push({
      title: isId ? "Lokasi Tepat & Cara Menemukan" : "Exact Location & How to Find",
      body: r.location,
      chips: area
        ? [`${area.name[locale]} (${area.unlockReq[locale]} · ${area.toughnessRange})`]
        : undefined,
    });
    steps.push({
      title: isId ? "Efek & Cara Memasang" : "Effect & How to Equip",
      body: isId
        ? `${r.description} Pasang di menu Runes (slot terbuka di Level 1, 10, 20, 30, dan 40).`
        : `${r.description} Equip inside the Runes menu (slots unlock at Levels 1, 10, 20, 30, and 40).`,
    });
  } else if (item.kind === "trinket") {
    const tr = item.data;
    title = tr.name;
    badge = "PAN TRINKET";
    wikiUrl = tr.wikiUrl;
    pinHref = `/?mode=autofill&pinType=trinket&pinId=${tr.id}`;
    const area = tr.areaIds?.[0] ? AREA_META_BY_ID[tr.areaIds[0]] : null;
    areaBadge = area?.shortName[locale] ?? tr.location;

    steps.push({
      title: isId ? `Cara Mendapatkan (${tr.location})` : `How to Obtain (${tr.location})`,
      body: tr.obtainment,
      chips: area ? [`${area.name[locale]} (${area.unlockReq[locale]})`] : [tr.location],
    });
    steps.push({
      title: isId ? "Efek Pan Trinket" : "Pan Trinket Perk",
      body: tr.perkText,
    });
  } else if (item.kind === "potion") {
    const pot = item.data;
    title = pot.name;
    badge = "POTION";
    priceText = pot.costText;
    wikiUrl = pot.wikiUrl;

    steps.push({
      title: isId ? `Beli di Vendor: ${pot.vendor}` : `Buy at Vendor: ${pot.vendor}`,
      body: isId
        ? `Harga: ${pot.costText}. Durasi efek aktif: ${pot.durationMinutes} menit.`
        : `Cost: ${pot.costText}. Active duration: ${pot.durationMinutes} minutes.`,
    });
    steps.push({
      title: isId ? "Efek Potion" : "Potion Effect",
      body: pot.effectText,
    });
  } else if (item.kind === "totem") {
    const tot = item.data;
    title = tot.name;
    badge = "TOTEM";
    priceText = tot.costText;

    steps.push({
      title: isId ? "Cara Mendapatkan Totem" : "How to Obtain Totem",
      body: isId
        ? `Dibeli dengan biaya ${tot.costText} (umumnya di Shard Merchant, Fortune River atau toko Event khusus). Letakkan Totem di dekat area farming-mu agar buff aktif untuk seluruh pemain di sekitar.`
        : `Purchased for ${tot.costText} (typically at the Shard Merchant in Fortune River or special Event shops). Place near your farming spot to buff nearby players.`,
    });
    steps.push({
      title: isId ? "Efek Totem" : "Totem Effect",
      body: tot.description,
    });
  } else if (item.kind === "permBuff") {
    const pb = item.data;
    title = pb.name;
    badge = pb.isMvp ? "WEEKLY MVP" : "PERMANENT BUFF";
    const area = pb.areaIds?.[0] ? AREA_META_BY_ID[pb.areaIds[0]] : null;
    areaBadge = area?.shortName[locale] ?? null;

    steps.push({
      title: isId ? "Sumber & Cara Membuka" : "Source & How to Unlock",
      body: pb.isMvp
        ? isId
          ? `${pb.source}. Pilih kandidat MVP setiap minggu di dalam game (hanya 1 buff MVP yang aktif per minggu).`
          : `${pb.source}. Vote for the weekly MVP buff in-game (only 1 MVP buff can be active per week).`
        : isId
          ? `Selesaikan sumber permanen: ${pb.source}. Setelah terbuka, bonus aktif permanen selamanya.`
          : `Complete permanent source: ${pb.source}. Once unlocked, this bonus applies permanently.`,
    });
    steps.push({
      title: isId ? "Efek Bonus" : "Stat Bonus",
      body: pb.description,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border-t border-[#2f364b] bg-[#12151e] shadow-2xl sm:rounded-xl sm:border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#242938] px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded bg-[#1f2433] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#e5a93b]">
                {badge}
              </span>
              {rarity && <RarityBadge rarity={rarity} locale={locale} />}
              {areaBadge && (
                <span className="inline-flex items-center gap-1 rounded bg-[#181c27] px-1.5 py-0.5 font-mono text-[10px] text-[#c5cbdc]">
                  <MapPin className="h-2.5 w-2.5 text-[#e5a93b]" />
                  {areaBadge}
                </span>
              )}
              {priceText && (
                <span className="font-mono text-xs font-bold text-[#e5a93b] tabular-nums">
                  {priceText}
                </span>
              )}
            </div>
            <h3 className="mt-1.5 font-display text-base font-bold text-[#f4f6fa] sm:text-lg">
              {title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isId ? "Tutup panduan" : "Close guide"}
            className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg text-[#8b93a8] transition hover:bg-[#1f2433] hover:text-white sm:min-h-0 sm:min-w-0 sm:p-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Step-by-Step Guide Body */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#e5a93b]">
            <Compass className="h-3.5 w-3.5" />
            {isId ? "Panduan Cara Mendapatkan" : "How to Obtain Guide"}
          </div>

          <div className="space-y-2.5">
            {steps.map((st, idx) => (
              <div
                key={idx}
                className="surface-inset rounded-xl p-3.5 text-xs"
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#211d15] font-mono text-[11px] font-bold text-[#e5a93b]">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[#f4f6fa]">{st.title}</p>
                    <p className="mt-1 leading-relaxed text-[#a5acc0]">
                      {st.body}
                    </p>
                    {st.chips && st.chips.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {st.chips.map((chip) => (
                          <span
                            key={chip}
                            className="inline-flex items-center gap-1 rounded-md border border-[#2a3042] bg-[#12151e] px-2 py-1 font-mono text-[11px] text-[#d1d5e2]"
                          >
                            {item.kind === "equipment" ? (
                              <Hammer className="h-3 w-3 shrink-0 text-[#e5a93b]" />
                            ) : item.kind === "museumOre" ? (
                              <MapPin className="h-3 w-3 shrink-0 text-[#e5a93b]" />
                            ) : item.kind === "panEnchant" ||
                              item.kind === "shovelEnchant" ? (
                              <Sparkles className="h-3 w-3 shrink-0 text-[#e5a93b]" />
                            ) : (
                              <ScrollText className="h-3 w-3 shrink-0 text-[#e5a93b]" />
                            )}
                            <span>{chip}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pb-safe flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#242938] bg-[#0f121a] px-4 py-3 sm:px-5 sm:pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {pinHref && (
              <Link
                href={pinHref}
                onClick={onClose}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#e5a93b] px-3.5 py-1.5 text-xs font-bold text-[#0b0d12] transition hover:bg-[#f0ba52] sm:min-h-0"
              >
                <Sliders className="h-3.5 w-3.5" />
                {isId ? "Pakai di Optimizer" : "Use in Optimizer"}
              </Link>
            )}
            {wikiUrl && (
              <a
                href={wikiUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#2a3042] bg-[#181c27] px-3 py-1.5 text-xs font-semibold text-[#f4f6fa] transition hover:border-[#e5a93b] sm:min-h-0"
              >
                Miraheze
                <ExternalLink className="h-3.5 w-3.5 text-[#8b93a8]" />
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[38px] items-center rounded-lg border border-[#2a3042] bg-[#181c27] px-3 py-1.5 text-xs font-semibold text-[#c5cbdc] transition hover:text-white sm:min-h-0"
          >
            {isId ? "Tutup" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
});
