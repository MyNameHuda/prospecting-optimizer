"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Database,
  GitCompareArrows,
  Layers,
  Lock,
  MapPin,
  PackageCheck,
  Play,
  Sliders,
  SlidersHorizontal,
  Target,
} from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/types/optimizer";

interface DatasetSummary {
  totalItems: number;
  pans: number;
  shovels: number;
  equipment: number;
  museumOres: number;
  syncedAt: string;
}

export function GuideContent({ summary }: { summary: DatasetSummary }) {
  const locale = useLocale() as Locale;
  const isId = locale === "id";
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const sections = [
    { id: "quickstart", label: isId ? "Alur 3 Langkah" : "3-Step Quick Start" },
    { id: "modes", label: isId ? "4 Mode Optimasi" : "4 Optimizer Modes" },
    { id: "rules", label: isId ? "Aturan Gear & Ring" : "Gear & Ring Rules" },
    { id: "buffs", label: isId ? "Profil Buff & Filter" : "Buffs & Filters" },
    { id: "workspace", label: isId ? "Top 5, Pin & Museum" : "Top 5, Pin & Museum" },
    { id: "stats", label: isId ? "Panel Stats & Rumus" : "Stats & Golden Rule" },
    { id: "faq", label: "FAQ" },
  ];

  const modeCards = [
    {
      badge: "MODE 01",
      title: isId ? "Max 1 Stat (Single Stat Max)" : "Single Stat Max",
      desc: isId
        ? "Memaksimalkan satu stat murni sampai batas tertingginya. Cocok untuk mencari build Luck murni saat berburu Exotic, atau build Sell Boost murni saat hendak menjual mineral."
        : "Pushes one stat to its absolute theoretical ceiling. Ideal for pure Luck hunting or swapping into a pure Sell Boost loadout right before selling ores.",
      example: isId
        ? "Contoh: Pilih Luck → langsung dapat kombinasi Pan, Enchant, 8 Ring, Mutation, dan 18 Museum dengan Luck maksimal."
        : "Example: Pick Luck → instantly get the exact Pan, Enchant, 8 Rings, Mutations, and 18 Museum setup with maximum Luck.",
      href: "/?mode=single&stat=luck",
      cta: isId ? "Coba Max Luck" : "Try Max Luck",
      icon: Target,
    },
    {
      badge: "MODE 02",
      title: isId ? "Hybrid Multi-Stat" : "Multi-Stat Hybrid",
      desc: isId
        ? "Menggabungkan beberapa stat sekaligus menggunakan slider bobot (0–100%) atau 5 Preset Cepat (Exotic Hunter, Fast Grinder, Cash Swap, Modifier Farm, All-Rounder)."
        : "Balances multiple stats at once using priority sliders (0–100%) or 5 built-in farming presets (Exotic Hunter, Fast Grinder, Cash Swap, Modifier Farm, All-Rounder).",
      example: isId
        ? "Contoh: 70% Luck + 20% Capacity + 10% Dig Strength agar hasil tambang tinggi tapi tetap cepat saat menggali."
        : "Example: 70% Luck + 20% Capacity + 10% Dig Strength for high rarity drops without sluggish digging.",
      href: "/?mode=hybrid",
      cta: isId ? "Coba Hybrid" : "Try Hybrid Mode",
      icon: Sliders,
    },
    {
      badge: "MODE 03",
      title: isId ? "Target Ambang Batas (Threshold)" : "Threshold Goal",
      desc: isId
        ? "Memaksimalkan stat utama sambil memaksa satu atau lebih stat lain mencapai angka minimal tertentu. Tanda centang hijau berarti seluruh syarat terpenuhi."
        : "Maximizes your primary stat while enforcing hard minimum floors on other stats. A green checkmark confirms every requirement is satisfied.",
      example: isId
        ? "Contoh: Maksimalkan Luck, tetapi wajib punya Size Boost ≥ 500% dan Toughness ≥ 7."
        : "Example: Maximize Luck while guaranteeing Size Boost ≥ 500% and Toughness ≥ 7.",
      href: "/?mode=threshold&stat=luck",
      cta: isId ? "Coba Threshold" : "Try Threshold",
      icon: SlidersHorizontal,
    },
    {
      badge: "MODE 04",
      title: isId ? "Kunci & Auto-Fill (Lock & Auto-Fill)" : "Lock & Auto-Fill",
      desc: isId
        ? "Kunci (Pin) item favorit atau item yang sudah kamu miliki di bagian Visual Loadout, lalu mesin akan otomatis melengkapi semua slot kosong sisanya dengan kombinasi terbaik."
        : "Pin the gear you already have or want to build around inside Visual Loadout, and the solver automatically fills every remaining slot optimally.",
      example: isId
        ? "Contoh: Pin Pan dan Shovel yang kamu pakai sekarang → lihat Ring, Enchant, dan Museum terbaik untuk melengkapinya."
        : "Example: Pin your current Pan and Shovel → immediately see the optimal Rings, Enchants, and Museum around them.",
      href: "/?mode=autofill",
      cta: isId ? "Coba Auto-Fill" : "Try Auto-Fill",
      icon: Lock,
    },
  ];

  const faqs = isId
    ? [
        {
          q: "Kenapa angka stat saya di dalam game sedikit berbeda dari hasil kalkulator?",
          a: "Pastikan 4 pengaturan ini sama persis dengan akunmu: (1) Jumlah Slot Ring (4–8), (2) Quality Tier (misal 5★ vs 6★ Merge), (3) Profil Buff (Gear Saja vs Standar vs Full Buffed), dan (4) Slot Museum Terbuka di dalam Filter & Buff Lanjutan (Gratis 5 / Cash 11 / Full 18).",
        },
        {
          q: "Saya sudah mencentang Duplikat Ring, tapi kenapa beberapa cincin hanya muncul 1 kali?",
          a: "Di dalam game Prospecting!, cincin tertentu memang berstatus 1-Only (seperti Ring of the Stars dan Ring of Ra) sehingga tidak boleh dipakai lebih dari satu. Mesin otomatis mematuhi aturan resmi tersebut agar build valid di dalam game.",
        },
        {
          q: "Apa maksud peringatan merah Shake Speed (1000–1700%) di panel Stats?",
          a: "Berdasarkan riset komunitas dan Miraheze Wiki, ada anomali/deadzone in-game di rentang Shake Speed 1000–1700% yang justru terasa lebih lambat dibanding 900–950%. Peringatan ini membantu kamu menghindari rentang tersebut atau mendorongnya melewati 1700%.",
        },
        {
          q: "Bagaimana cara mencari kombinasi terbaik khusus dari item yang sudah saya punya saja?",
          a: 'Klik tombol "Inventaris" di baris aturan, centang Pan, Shovel, dan Equipment yang kamu miliki, lalu buka "Filter & Buff Lanjutan" dan aktifkan opsi "Mode Inventaris Saya". Daftar inventarismu tersimpan otomatis di browser.',
        },
        {
          q: "Bagaimana cara cepat memasukkan item tertentu dari Katalog Miraheze ke Optimizer?",
          a: 'Buka menu Katalog Miraheze, cari item yang kamu inginkan, lalu klik tombol "Pakai di Optimizer". Website otomatis membawa kamu ke Optimizer dalam mode Auto-Fill dengan item tersebut sudah terkunci (Pinned).',
        },
      ]
    : [
        {
          q: "Why do my in-game stats look slightly different from the calculator?",
          a: "Verify 4 settings match your account: (1) Ring Slots (4–8), (2) Quality Tier (e.g. 5★ vs 6★ Merged), (3) Buff Profile (Gear Only vs Standard vs Full Buffed), and (4) Unlocked Museum Tier inside Filters & Buffs (Free 5 / Cash 11 / Full 18).",
        },
        {
          q: "I enabled Duplicate Rings, so why does a specific ring only appear once?",
          a: "Certain rings in Prospecting! (such as Ring of the Stars and Ring of Ra) are hard-capped to 1 copy per loadout in-game. The solver strictly enforces these 1-Only rules so every recommendation is actually equippable.",
        },
        {
          q: "What does the red Shake Speed Deadzone (1000–1700%) warning mean?",
          a: "Per Miraheze's Stat Systems Guide, Shake Speed between 1000% and 1700% currently suffers from an in-game timing bug making it slower than 900–950%. The warning alerts you to either stay near 950% or push past 1700%.",
        },
        {
          q: "How do I optimize using only items I already own?",
          a: 'Tap "Inventory" in the rules strip, select the Pans, Shovels, and Equipment you own, then open "Filters & Buffs" and check "My Inventory Only". Your owned checklist is saved automatically in your browser.',
        },
        {
          q: "How do I send an item straight from the Miraheze Catalog into the Optimizer?",
          a: 'Open the Miraheze Catalog, find any Pan, Shovel, Enchant, or Jewelry piece, and tap "Use in Optimizer". It opens the Optimizer in Lock & Auto-Fill mode with that exact item pre-pinned.',
        },
      ];

  return (
    <div className="space-y-6">
      {/* HEADER + PRIMARY CTAS */}
      <section className="surface-card rounded-xl p-4 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#e5a93b]/35 bg-[#211d15] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#e5a93b]">
              <BookOpen className="h-3.5 w-3.5" />
              {isId
                ? `Panduan Pengguna · ${summary.totalItems} Data Sinkron Miraheze`
                : `User Guide · ${summary.totalItems} Live Miraheze Records`}
            </span>
            <h1 className="mt-3 font-display text-xl font-bold tracking-tight text-[#f4f6fa] sm:text-2xl">
              {isId
                ? "Cara Menggunakan Prospecting! Build Optimizer"
                : "How to Use the Prospecting! Build Optimizer"}
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[#9ca3b8] sm:text-sm">
              {isId
                ? "Pelajari langkah demi langkah cara memilih mode optimasi, mengatur slot Ring & Museum 18, membaca rumus Golden Rule Miraheze, hingga mengekspor build ke Discord."
                : "Step-by-step guide to choosing optimization modes, configuring Ring slots & 18 Museum pedestals, reading Miraheze's Golden Rule stats, and sharing builds."}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row lg:shrink-0">
            <Link
              href="/?tour=1"
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#e5a93b] px-4 py-2 text-xs font-bold text-[#0b0d12] transition hover:bg-[#f0ba52] sm:text-sm"
            >
              <Play className="h-4 w-4 fill-current" />
              {isId ? "Mulai Tur Interaktif (1 Menit)" : "Start 1-Min Interactive Tour"}
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[#2a3042] bg-[#181c27] px-4 py-2 text-xs font-semibold text-[#f4f6fa] transition hover:border-[#e5a93b] sm:text-sm"
            >
              <Compass className="h-4 w-4 text-[#e5a93b]" />
              {isId ? "Buka Optimizer" : "Open Optimizer"}
            </Link>
          </div>
        </div>

        {/* Horizontal Quick-Jump Anchor Strip */}
        <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto border-t border-[#242938] px-4 pt-3.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {sections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="inline-flex min-h-[34px] shrink-0 items-center rounded-lg border border-[#242938] bg-[#181c27] px-3 py-1 text-xs font-medium text-[#c5cbdc] transition hover:border-[#e5a93b] hover:text-[#f4f6fa] sm:min-h-0"
            >
              {sec.label}
            </a>
          ))}
        </div>
      </section>

      {/* SECTION 1: 3-STEP QUICK START */}
      <section id="quickstart" className="scroll-mt-20 space-y-3">
        <h2 className="font-display text-base font-bold text-[#f4f6fa] sm:text-lg">
          {isId ? "1. Mulai Cepat dalam 30 Detik" : "1. Quick Start in 30 Seconds"}
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            {
              num: "01",
              title: isId ? "Tentukan Target & Mode" : "Pick Your Target & Mode",
              desc: isId
                ? "Pilih stat incaran (misal Luck atau Sell Boost), atau masuk ke Hybrid Multi-Stat jika ingin campuran beberapa stat sekaligus."
                : "Pick a target stat (like Luck or Sell Boost), or choose Multi-Stat Hybrid to balance multiple stats at once.",
            },
            {
              num: "02",
              title: isId ? "Sesuaikan Kondisi Akun" : "Match Your Account Progress",
              desc: isId
                ? "Setel Slot Ring (4–8), Quality (1★–6★), serta pilih profil Gear Saja / Standar (+Museum) / Full Buffed. Buka Filter Lanjutan untuk batas budget cash."
                : "Set Ring Slots (4–8), crafting Quality (1★–6★), and Gear Only / Standard / Full Buffed. Open Filters & Buffs for cash budgets or toughness.",
            },
            {
              num: "03",
              title: isId ? "Pilih Top 5, Pin & Salin" : "Pick Top 5, Pin & Export",
              desc: isId
                ? "Klik salah satu kartu Top 5 untuk melihat susunan gear & 18 Museum-nya. Kunci item dengan Pin, bandingkan Build A vs B, atau salin ke Discord."
                : "Click any Top 5 card to inspect its full gear & 18 Museum pedestals. Pin favorites, compare Build A vs B, or copy a Discord summary.",
            },
          ].map((step) => (
            <div key={step.num} className="surface-card rounded-xl p-4">
              <span className="inline-block rounded bg-[#211d15] px-2 py-0.5 font-mono text-xs font-bold text-[#e5a93b]">
                STEP {step.num}
              </span>
              <h3 className="mt-2.5 font-display text-sm font-bold text-[#f4f6fa] sm:text-base">
                {step.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#9ca3b8]">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: 4 OPTIMIZATION MODES */}
      <section id="modes" className="scroll-mt-20 space-y-3">
        <h2 className="font-display text-base font-bold text-[#f4f6fa] sm:text-lg">
          {isId ? "2. Mengenal 4 Mode Optimasi" : "2. Understanding the 4 Optimization Modes"}
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {modeCards.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.badge}
                className="surface-card flex flex-col justify-between rounded-xl p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#e5a93b]">
                      <Icon className="h-3.5 w-3.5" />
                      {m.badge}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#f4f6fa]">
                    {m.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#c5cbdc]">
                    {m.desc}
                  </p>
                  <p className="mt-2.5 rounded-lg border border-[#242938] bg-[#181c27] px-3 py-2 text-[11px] text-[#9ca3b8]">
                    {m.example}
                  </p>
                </div>

                <div className="mt-3.5 border-t border-[#1e2330] pt-3">
                  <Link
                    href={m.href}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#2a3042] bg-[#181c27] px-3 py-1.5 text-xs font-semibold text-[#f4f6fa] transition hover:border-[#e5a93b] hover:text-[#e5a93b] sm:min-h-0"
                  >
                    {m.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: GEAR, AREA PROGRESSION & RING RULES */}
      <section id="rules" className="scroll-mt-20 space-y-3">
        <h2 className="font-display text-base font-bold text-[#f4f6fa] sm:text-lg">
          {isId
            ? "3. Filter Area Terbuka (Pemula → Endgame), Aturan Gear & Inventaris"
            : "3. Unlocked Area Progression (Starter → Endgame), Gear Rules & Inventory"}
        </h2>

        {/* Dedicated Unlocked Areas Callout with 1-Click Progression Demos */}
        <div className="rounded-xl border border-[#e5a93b]/40 bg-[#171510] p-4">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#e5a93b]">
                <MapPin className="h-3.5 w-3.5" />
                {isId ? "Fitur Progres Area (Pemula s/d Endgame)" : "Area Progression Filter (Starter → Endgame)"}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#d8ccb5]">
                {isId
                  ? 'Pilih area terjauh yang sudah kamu buka di baris "Area Terbuka" (atau klik "Pilih Manual" untuk centang area tertentu termasuk The Void). Mesin otomatis hanya memakai Pan, Shovel, resep Equipment yang mineral & blueprint-nya ada di area tersebut, Ore Museum, Rune, Trinket, serta batas sistem asli game (Pan Enchant di Fortune River, Shovel Enchant di Crystal Caverns, 6★ Forge di Magma Furnace, Mutasi di Frozen Peak).'
                  : 'Select your furthest unlocked area in the "Unlocked Areas" bar (or open "Custom Areas" to check off specific zones including The Void). The solver strictly uses Pans, Shovels, craftable Equipment whose recipe minerals & blueprints exist there, Museum Ores, Runes, Trinkets, and real system unlock milestones (Pan Enchant @ Fortune River, Shovel Enchant @ Crystal Caverns, 6★ Forge @ Magma Furnace, Mutations @ Frozen Peak).'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 lg:shrink-0">
              <Link
                href="/?area=rubble-creek&limited=0"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#e5a93b]/50 bg-[#241f15] px-3 py-1.5 text-xs font-semibold text-[#e5a93b] transition hover:bg-[#e5a93b] hover:text-[#0b0d12] sm:min-h-0"
              >
                {isId ? "Coba Pemula (Rubble Creek)" : "Try Starter (Rubble Creek)"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/?area=caldera-park&limited=0"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#343b52] bg-[#181c27] px-3 py-1.5 text-xs font-semibold text-[#f4f6fa] transition hover:border-[#e5a93b] sm:min-h-0"
              >
                {isId ? "Mid-Game (Caldera)" : "Mid-Game (Caldera)"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/?area=snowy-mountains&limited=0"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#343b52] bg-[#181c27] px-3 py-1.5 text-xs font-semibold text-[#f4f6fa] transition hover:border-[#e5a93b] sm:min-h-0"
              >
                {isId ? "Late (Frozen Peak)" : "Late (Frozen Peak)"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="surface-card rounded-xl p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: isId ? "Jumlah Slot Ring (4 / 6 / 7 / 8)" : "Ring Slots (4 / 6 / 7 / 8)",
                desc: isId
                  ? "Sesuaikan dengan slot cincin yang aktif di karaktermu (termasuk tambahan slot dari gamepass/unlock)."
                  : "Matches the exact number of ring slots unlocked on your account.",
              },
              {
                title: isId ? "Quality Tier (1★ / Avg / 5★ / 6★)" : "Quality Tier (1★ / Avg / 5★ / 6★)",
                desc: isId
                  ? "Menentukan roll stat perhiasan: 1★ terendah, Avg rata-rata 50%, 5★ roll maksimal crafting biasa, dan 6★ hasil Merge maksimal."
                  : "Controls jewelry roll quality: 1★ minimum, Avg 50% midpoint, 5★ perfect craft, and 6★ Merged max rolls.",
              },
              {
                title: isId ? "Duplikat Ring" : "Duplicate Rings",
                desc: isId
                  ? "Bila aktif, solver boleh memasang cincin terkuat secara berulang. Cincin bertanda 1-Only (misal Ring of the Stars) tetap dibatasi 1 buah."
                  : "Allows stacking the strongest ring across multiple slots while strictly respecting in-game 1-Only caps.",
              },
              {
                title: "Mutations (Frozen Peak)",
                desc: isId
                  ? "Memilih mutasi equipment terbaik (seperti Prismatic, Voidtorn, atau Electrified) sesuai target stat yang sedang dihitung."
                  : "Auto-selects the strongest Frozen Peak equipment mutations (Prismatic, Voidtorn, Electrified, etc.) for your goal.",
              },
              {
                title: "Limited Items",
                desc: isId
                  ? "Matikan opsi ini jika kamu ingin build yang 100% hanya memakai item permanen dan mudah didapat tanpa item event terbatas."
                  : "Turn this off to exclude seasonal/event-limited gear and only use permanently obtainable items.",
              },
              {
                title: isId ? "Inventaris Saya (Owned Only)" : "My Inventory (Owned Only)",
                desc: isId
                  ? "Klik Inventaris untuk mencentang item yang kamu miliki, lalu aktifkan Mode Inventaris Saya di Filter Lanjutan agar rekomendasi langsung siap pakai."
                  : "Tap Inventory to check off gear you own, then enable My Inventory Only inside Filters & Buffs to optimize strictly with your bag.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="surface-inset rounded-lg p-3.5"
              >
                <h3 className="text-xs font-bold text-[#f4f6fa] sm:text-sm">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9ca3b8]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: BUFF PROFILES & ADVANCED FILTERS */}
      <section id="buffs" className="scroll-mt-20 space-y-3">
        <h2 className="font-display text-base font-bold text-[#f4f6fa] sm:text-lg">
          {isId ? "4. Profil Buff Cepat & Filter Lanjutan" : "4. Quick Buff Profiles & Advanced Filters"}
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            {
              tag: isId ? "GEAR SAJA" : "GEAR ONLY",
              title: isId ? "Bandingkan Gear Murni" : "Pure Gear Comparison",
              desc: isId
                ? "Mematikan Museum, Rune, Trinket, dan Buff. Cocok untuk melihat seberapa besar lompatan stat saat upgrade Pan, Shovel, atau Ring baru."
                : "Disables Museum, Runes, Trinkets, and Buffs. Best for checking raw upgrades when swapping a Pan, Shovel, or Ring.",
            },
            {
              tag: isId ? "STANDAR (+MUSEUM)" : "STANDARD (+MUSEUM)",
              title: isId ? "Kondisi Bermain Harian" : "Everyday Farming Baseline",
              desc: isId
                ? "Menyalakan 18 Pedestal Museum, 5 Rune, Pan Trinket, dan Permanent Buff tanpa buff sementara. Paling mendekati sesi farming normal."
                : "Enables Museum pedestals, 5 Runes, Pan Trinket, and Permanent Buffs without consumables — ideal for daily farming.",
            },
            {
              tag: "FULL BUFFED",
              title: isId ? "Potensi Maksimal Event" : "Peak Event Ceiling",
              desc: isId
                ? "Menyalakan Totem, Friends Online, Meteor Shower (×2), XP Cookie, dan Potion untuk melihat batas tertinggi saat event besar."
                : "Enables Totems, Friends Online, Meteor Shower (×2), XP Cookie, and Potions to simulate peak event stats.",
            },
          ].map((b) => (
            <div key={b.tag} className="surface-card rounded-xl p-4">
              <span className="rounded bg-[#1f2433] px-2 py-0.5 font-mono text-[10px] font-bold text-[#e5a93b]">
                {b.tag}
              </span>
              <h3 className="mt-2 font-display text-sm font-bold text-[#f4f6fa]">
                {b.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#9ca3b8]">
                {b.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="surface-card rounded-xl p-4 text-xs leading-relaxed text-[#c5cbdc]">
          <div className="flex items-start gap-2.5">
            <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#e5a93b]" />
            <div>
              <p className="font-semibold text-[#f4f6fa]">
                {isId
                  ? 'Apa saja di dalam "Filter & Buff Lanjutan"?'
                  : 'What is inside "Filters & Buffs"?'}
              </p>
              <p className="mt-1 text-[#9ca3b8]">
                {isId
                  ? "Kamu bisa membatasi Max Budget Cash (dari $50M sampai $100T), menetapkan Min. Toughness Shovel (T1–T11) agar sanggup menggali di lokasi sulit, memilih jumlah Slot Museum Terbuka (5 Gratis / 11 Cash / 18 Full), menyalakan tiap lapisan sistem secara terpisah, serta memilih Mastery Luck, Weekly MVP, kondisi Nighttime/Sunlight/Alone, Totem, Event, dan Potion aktif."
                  : "Set a Max Cash Budget ($50M to $100T), enforce Min Shovel Toughness (T1–T11) for tougher areas, choose Unlocked Museum Tier (5 Free / 11 Cash / 18 Full), toggle individual buff layers, and customize Mastery Luck, Weekly MVP, Nighttime/Sunlight/Alone conditions, Totems, Events, and active Potions."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: WORKSPACE TABS & CATALOG */}
      <section id="workspace" className="scroll-mt-20 space-y-3">
        <h2 className="font-display text-base font-bold text-[#f4f6fa] sm:text-lg">
          {isId
            ? "5. Fitur Workspace: Top 5, Pin, Museum 18, Bandingkan, Preset & Katalog"
            : "5. Workspace Features: Top 5, Pin, Museum 18, Compare, Presets & Catalog"}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Lock,
              title: isId ? "Pin & Edit Manual" : "Pin & Live Manual Editing",
              desc: isId
                ? "Ubah dropdown item mana pun untuk melihat perubahan stat secara instan (muncul label Edited). Klik Pin untuk mengunci slot agar tidak diganti oleh solver."
                : "Change any item dropdown to see live stat recalculation (tagged Edited). Click Pin to lock that slot so the solver builds around it.",
            },
            {
              icon: Building2,
              title: isId ? "Tab Museum (18 Pedestal)" : "Museum Tab (18 Pedestals)",
              desc: isId
                ? "Menampilkan rekomendasi 18 mineral per rarity lengkap dengan Modifier Rider optimal serta batas Min Weight (kg) agar bonus museum aktif penuh."
                : "Lists all 18 optimal museum ores by rarity, their best Modifier Rider, and the Min Weight (kg) gate needed for maximum museum bonuses.",
            },
            {
              icon: GitCompareArrows,
              title: isId ? "Bandingkan Build A vs B" : "Compare Build A vs B",
              desc: isId
                ? 'Di panel/tab Stats, klik "Tandai Build A" pada satu setup lalu "Tandai Build B" pada setup lain untuk melihat selisih (Delta %) seluruh 9 stat, digs/pan, dan harga.'
                : 'In the Stats panel/tab, tap "Pin as Build A" on one build and "Pin as Build B" on another to compare exact stat deltas, digs/pan, and cost.',
            },
            {
              icon: Bookmark,
              title: isId ? "Preset Tersimpan" : "Saved Presets",
              desc: isId
                ? 'Simpan racikan build favorit (misal "Exotic Night" atau "Sell Swap") ke penyimpanan browser agar bisa dipanggil ulang dalam 1 klik kapan saja.'
                : 'Save favorite builds (such as "Exotic Night" or "Sell Swap") locally in your browser so you can reload them in one tap anytime.',
            },
            {
              icon: Copy,
              title: isId ? "Salin ke Discord & Link" : "Discord Export & Share Link",
              desc: isId
                ? 'Tombol "Discord" menyalin ringkasan build rapi berformat Markdown (Pan, Shovel, Enchant, Ring, serta Total/Base stat) siap tempel ke server Discord.'
                : 'The "Discord" button copies a clean Markdown summary of your Pan, Shovel, Enchants, Rings, and Total/Base stats ready to paste into Discord.',
            },
            {
              icon: Database,
              title: isId ? "Katalog Miraheze (376 Data)" : `Miraheze Catalog (${summary.totalItems} Records)`,
              desc: isId
                ? `Telusuri ${summary.pans} Pans, ${summary.shovels} Shovels, ${summary.equipment} Equipment, dan ${summary.museumOres} Museum Ores asli wiki, lalu klik "Pakai di Optimizer" untuk langsung memakainya.`
                : `Browse ${summary.pans} Pans, ${summary.shovels} Shovels, ${summary.equipment} Equipment, and ${summary.museumOres} Museum Ores from Miraheze, then tap "Use in Optimizer" on any entry.`,
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="surface-card rounded-xl p-4">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-[#e5a93b]" />
                  <h3 className="font-display text-sm font-bold text-[#f4f6fa]">
                    {feat.title}
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9ca3b8]">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 6: STATS PANEL & GOLDEN RULE FORMULA */}
      <section id="stats" className="scroll-mt-20 space-y-3">
        <h2 className="font-display text-base font-bold text-[#f4f6fa] sm:text-lg">
          {isId
            ? "6. Membaca Panel Settings → Stats & Rumus Golden Rule"
            : "6. Reading Settings → Stats & the Golden Rule Formula"}
        </h2>
        <div className="surface-card space-y-4 rounded-xl p-4 sm:p-5">
          <div className="rounded-lg border border-[#e5a93b]/35 bg-[#171510] p-3.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#e5a93b]">
              Miraheze Golden Rule Formula
            </p>
            <p className="mt-1.5 font-mono text-xs font-bold text-[#f4f6fa] sm:text-sm">
              Total = (Base + Flats) × (1 + Total Boost %) × Event Multiplier
            </p>
            <p className="mt-1.5 text-xs text-[#a5acc0]">
              {isId
                ? "Setiap baris di panel Stats tampil dalam format Total (Base) — contoh 156,525 (18,020). Ketuk baris stat mana pun untuk membongkar kontribusi Pan + Enchant, Shovel, Jewelry + Mutation, Flats, Museum %, Runes %, dan Event Multiplier."
                : "Every stat row displays Total (Base) — e.g. 156,525 (18,020). Tap any stat row to expand the exact breakdown from Pan + Enchant, Shovel, Jewelry + Mutations, Flats, Museum %, Runes %, and Event Multipliers."}
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="surface-inset rounded-lg p-3.5">
              <p className="font-mono text-[11px] font-semibold uppercase text-[#e5a93b]">
                Dig Cliff (Digs / Pan)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#c5cbdc]">
                {isId
                  ? "Jumlah galian untuk mengisi penuh pan (ceil(Capacity / Dig Strength)). Mengurangi 1 galian per pan memberi peningkatan kecepatan jauh lebih besar daripada tambahan speed tipis."
                  : "Number of digs needed to fill a pan (ceil(Capacity / Dig Strength)). Dropping by 1 full dig per pan gives a huge real-world speed jump."}
              </p>
            </div>

            <div className="surface-inset rounded-lg p-3.5">
              <p className="font-mono text-[11px] font-semibold uppercase text-[#e5a93b]">
                Modifier Job 1 & Job 2
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#c5cbdc]">
                {isId
                  ? "Job 1 menunjukkan persentase mineral yang keluar membawa modifier, sedangkan Job 2 menunjukkan peluang mendapatkan modifier langka bernilai tinggi."
                  : "Job 1 estimates the share of mined ores carrying a modifier, while Job 2 tracks modifier rarity quality weight."}
              </p>
            </div>

            <div className="rounded-lg border border-rose-500/35 bg-[#24161a] p-3.5">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-rose-300">
                <AlertTriangle className="h-3.5 w-3.5" />
                Shake Speed Deadzone
              </p>
              <p className="mt-1 text-xs leading-relaxed text-rose-100/85">
                {isId
                  ? "Rentang 1000–1700% Shake Speed di game diketahui lebih lambat daripada 900–950%. Panel Stats otomatis memberi peringatan jika build menyentuh zona ini."
                  : "1000–1700% Shake Speed shakes slower in-game than 900–950%. The diagnostics panel automatically flags builds in this deadzone."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: INTERACTIVE FAQ ACCORDION */}
      <section id="faq" className="scroll-mt-20 space-y-3">
        <h2 className="font-display text-base font-bold text-[#f4f6fa] sm:text-lg">
          {isId ? "7. Pertanyaan yang Sering Ditanyakan (FAQ)" : "7. Frequently Asked Questions (FAQ)"}
        </h2>
        <div className="surface-card divide-y divide-[#1e2330] overflow-hidden rounded-xl">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#171b26]"
                >
                  <span className="text-xs font-semibold text-[#f4f6fa] sm:text-sm">
                    {item.q}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-[#e5a93b]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#6c748a]" />
                  )}
                </button>
                {isOpen && (
                  <div className="border-t border-[#1e2330] bg-[#0e1118] px-4 py-3 text-xs leading-relaxed text-[#a5acc0] sm:text-[13px]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* BOTTOM ACTION CARD */}
      <section className="surface-card flex flex-col items-start justify-between gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-start gap-2.5">
          <PackageCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#e5a93b]" />
          <div>
            <p className="font-display text-sm font-bold text-[#f4f6fa]">
              {isId ? "Siap mencoba langsung?" : "Ready to build your optimal loadout?"}
            </p>
            <p className="mt-0.5 text-xs text-[#8b93a8]">
              {isId
                ? "Jalankan tur interaktif di halaman Optimizer atau langsung mulai meracik build."
                : "Launch the step-by-step interactive tour or jump straight into the Optimizer."}
            </p>
          </div>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Link
            href="/?tour=1"
            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#e5a93b] px-4 py-2 text-xs font-bold text-[#0b0d12] transition hover:bg-[#f0ba52] sm:flex-none"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {isId ? "Mulai Tur Interaktif" : "Start Interactive Tour"}
          </Link>
          <Link
            href="/catalog"
            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#2a3042] bg-[#181c27] px-4 py-2 text-xs font-semibold text-[#f4f6fa] transition hover:border-[#e5a93b] sm:flex-none"
          >
            <Database className="h-3.5 w-3.5 text-[#9ca3b8]" />
            {isId ? "Buka Katalog" : "Browse Catalog"}
          </Link>
        </div>
      </section>
    </div>
  );
}
