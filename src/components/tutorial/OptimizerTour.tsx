"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  Lightbulb,
  Play,
  X,
} from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/types/optimizer";

const WELCOME_DISMISSED_KEY = "prospecting_opt_welcome_dismissed_v1";

interface TourStepDef {
  id: string;
  selectors: string[];
  title: { en: string; id: string };
  body: { en: string; id: string };
  tip: { en: string; id: string };
}

const TOUR_STEPS: TourStepDef[] = [
  {
    id: "modes",
    selectors: ['[data-tour="modes"]'],
    title: {
      en: "1. Pick Mode, Buff Profile & Target Stat",
      id: "1. Pilih Mode, Profil Buff & Stat Target",
    },
    body: {
      en: "Choose from 3 modes: Stat Max (click 1 or multiple stats to maximize them equally — no percentages needed), Threshold Goal (minimum requirements), or Lock & Auto-Fill. Then choose Gear Only, Standard (+Museum), or Full Buffed.",
      id: "Pilih 1 dari 3 mode: Stat Max (klik 1 atau beberapa stat sekaligus tanpa perlu mengatur persentase), Target Ambang Batas (syarat minimal), atau Kunci & Auto-Fill. Lalu pilih profil Gear Saja, Standar (+Museum), atau Full Buffed.",
    },
    tip: {
      en: "In Stat Max, simply tap multiple stats (e.g. Luck + Capacity + Dig Strength) to build balanced farming loadouts instantly.",
      id: "Di Stat Max, cukup klik beberapa stat sekaligus (misal Luck + Capacity + Dig Strength) untuk langsung meracik build farming seimbang.",
    },
  },
  {
    id: "areas",
    selectors: ['[data-tour="areas"]'],
    title: {
      en: "2. Filter by Your Unlocked Areas (Starter → Endgame)",
      id: "2. Pilih Area yang Sudah Terbuka (Pemula → Endgame)",
    },
    body: {
      en: "New or mid-game player? Pick your furthest unlocked area (e.g. Rubble Creek, Crystal Caverns, Caldera Park, or Frozen Peak) — or click Custom Areas to check off exact areas. Every Pan, Shovel, Ring recipe, Museum Ore, Rune, and system unlock automatically matches your real progress!",
      id: "Pemain baru atau mid-game? Pilih area terjauh yang sudah terbuka (misal Rubble Creek, Crystal Caverns, Caldera Park, atau Frozen Peak) — atau klik Pilih Manual. Semua Pan, Shovel, resep Ring, Ore Museum, Rune, dan batas sistem (Enchant / 6★ / Mutasi) otomatis menyesuaikan progres aslimu!",
    },
    tip: {
      en: "Stage 1 (Rubble Creek) recommends beginner-only gear; Stage 5 unlocks 6★ Forge; Stage 6 unlocks Frozen Peak Mutations.",
      id: "Area 1 (Rubble Creek) hanya merekomendasikan gear pemula; Area 5 membuka Forge 6★; Area 6 membuka Mutasi Frozen Peak.",
    },
  },
  {
    id: "rules",
    selectors: ['[data-tour="rules"]'],
    title: {
      en: "3. Set Ring Slots, Quality Tier & Account Rules",
      id: "3. Atur Slot Ring, Quality Tier & Aturan Akun",
    },
    body: {
      en: "Match your in-game Ring Slots (4–8) and crafting Quality (1★ to 6★ Merged). Toggle Duplicate Rings, Mutations, or Limited Items — or tap Inventory to restrict results strictly to items you already own.",
      id: "Sesuaikan Jumlah Slot Ring (4–8) dan kualitas crafting (1★–6★ Merge). Aktif/matikan Duplikat Ring, Mutations, Limited Items, atau klik Inventaris agar hanya meracik item yang kamu miliki.",
    },
    tip: {
      en: 'Click "Filters & Buffs" above this row to set Max Budget, Min Toughness, Museum slots, Potions, and Totems.',
      id: 'Klik "Filter & Buff Lanjutan" di kanan atas panel ini untuk mengatur Budget Cash, Min. Toughness, Slot Museum, Potion, dan Totem.',
    },
  },
  {
    id: "top5",
    selectors: ['[data-tour="top5"]'],
    title: {
      en: "4. Compare the Top 5 Recommendations",
      id: "4. Pilih dari Top 5 Rekomendasi Build",
    },
    body: {
      en: "The engine generates 5 distinct optimal combinations (#1 Optimal Meta, #2 Unique Rings Only, and strong alternatives) showing your target stat, Pan + Enchant, estimated cash cost, and digs per pan.",
      id: "Mesin otomatis meracik 5 kombinasi terbaik (#1 Optimal Meta, #2 Unique Rings Only, hingga alternatif lain) lengkap dengan total stat target, Pan + Enchant, estimasi biaya, dan jumlah galian per pan.",
    },
    tip: {
      en: "On mobile phones, swipe left/right on these cards to browse all 5 recommendations cleanly.",
      id: "Di layar HP, geser kartu ke kiri/kanan untuk melihat kelima rekomendasi build tanpa scroll panjang.",
    },
  },
  {
    id: "loadout",
    selectors: ['[data-tour="loadout"]'],
    title: {
      en: "5. Pin Slots, Swap Gear & Inspect Museum 18",
      id: "5. Kunci (Pin) Item, Edit Manual & Cek Museum 18",
    },
    body: {
      en: 'Swap any Pan, Shovel, Enchant, Ring, or Mutation manually to test ideas live. Click "Pin" on any item to lock it so the optimizer auto-fills all other slots around it. Switch tabs for Museum 18, Compare A vs B, and Saved Presets.',
      id: 'Ganti dropdown Pan, Shovel, Enchant, Ring, atau Mutation secara manual untuk simulasi langsung. Klik "Pin" agar slot tidak berubah saat dihitung ulang, atau pindah tab ke Museum 18, Bandingkan A vs B, dan Preset.',
    },
    tip: {
      en: 'You can also jump straight from the Miraheze Catalog by clicking "Use in Optimizer" on any item.',
      id: 'Kamu juga bisa langsung mengunci item dari halaman Katalog Miraheze lewat tombol "Pakai di Optimizer".',
    },
  },
  {
    id: "stats",
    selectors: ['[data-tour="stats-desktop"]', '[data-tour="stats-mobile"]'],
    title: {
      en: "6. Read Live Settings → Stats & Export",
      id: "6. Baca Panel Settings → Stats & Salin Discord",
    },
    body: {
      en: "Numbers match in-game Settings → Stats in Total (Base) format following Miraheze's Golden Rule. Tap any stat row to expand every source, check Dig Cliff / Shake Speed warnings, or copy a clean summary for Discord.",
      id: "Angka tampil dalam format Total (Base) yang akurat sesuai Golden Rule Miraheze. Ketuk baris stat untuk melihat rincian sumbernya, cek peringatan Dig Cliff / Shake Speed, atau salin ringkasan untuk Discord.",
    },
    tip: {
      en: 'Tap "Pin as Build A" and "Pin as Build B" on two different setups to see exact stat deltas side-by-side.',
      id: 'Gunakan "Tandai Build A" dan "Tandai Build B" pada 2 kombinasi berbeda untuk membandingkan selisih seluruh 9 stat.',
    },
  },
  {
    id: "guide",
    selectors: ['[data-tour="tour-trigger"]'],
    title: {
      en: "7. Need Deep Formulas or Examples? Open the Guide",
      id: "7. Butuh Penjelasan Rumus & FAQ? Buka Panduan",
    },
    body: {
      en: "You're ready to optimize! Re-open this interactive tour anytime using the Tour button, or visit the full Guide page for mode walkthroughs, Golden Rule math, and frequently asked questions.",
      id: "Kamu sudah siap meracik build! Kamu bisa mengulang tur interaktif ini kapan saja lewat tombol Tur, atau buka halaman Panduan lengkap untuk melihat rumus Golden Rule, contoh strategi, dan FAQ.",
    },
    tip: {
      en: "Bookmark your favorite setups inside the Saved Presets tab — they stay saved in your browser.",
      id: "Simpan build andalanmu di tab Preset Tersimpan — datanya otomatis tersimpan di browser perangkatmu.",
    },
  },
];

interface HighlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleElement(selectors: string[]): HTMLElement | null {
  for (const sel of selectors) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

export function WelcomeTourBanner({
  onStartTour,
}: {
  onStartTour: () => void;
}) {
  const locale = useLocale() as Locale;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const dismissed = localStorage.getItem(WELCOME_DISMISSED_KEY);
      if (!dismissed) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(WELCOME_DISMISSED_KEY, "1");
    } catch {
      // ignore
    }
  };

  if (!visible) return null;

  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#e5a93b]/40 bg-[#171510] px-3.5 py-3 sm:flex-row sm:items-center sm:px-4">
      <div className="flex items-start gap-2.5 sm:items-center">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e5a93b]/15 text-[#e5a93b] sm:mt-0">
          <Compass className="h-4 w-4" />
        </div>
        <div className="min-w-0 text-xs sm:text-sm">
          <p className="font-semibold text-[#f4f6fa]">
            {locale === "id"
              ? "Baru pertama kali menggunakan Optimizer ini?"
              : "First time using this Build Optimizer?"}
          </p>
          <p className="mt-0.5 text-xs text-[#a5acc0]">
            {locale === "id"
              ? "Ikuti tur interaktif 1 menit untuk memahami seluruh fitur, atau buka halaman panduan lengkap."
              : "Take a 1-minute interactive tour of every control, or browse the complete guide."}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
        <button
          type="button"
          onClick={() => {
            handleDismiss();
            onStartTour();
          }}
          className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#e5a93b] px-3 py-1.5 text-xs font-bold text-[#0b0d12] transition hover:bg-[#f0ba52] sm:min-h-0 sm:flex-none"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          {locale === "id" ? "Mulai Tur 1 Menit" : "Start 1-Min Tour"}
        </button>

        <Link
          href="/guide"
          onClick={handleDismiss}
          className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#343b52] bg-[#181c27] px-3 py-1.5 text-xs font-semibold text-[#f4f6fa] transition hover:border-[#e5a93b] sm:min-h-0 sm:flex-none"
        >
          <BookOpen className="h-3.5 w-3.5 text-[#e5a93b]" />
          {locale === "id" ? "Buka Panduan" : "Open Guide"}
        </Link>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label={locale === "id" ? "Tutup banner sambutan" : "Dismiss welcome banner"}
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#8b93a8] transition hover:bg-[#242938] hover:text-[#f4f6fa] sm:min-h-0 sm:min-w-0 sm:p-1.5"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function OptimizerSpotlightTour({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const locale = useLocale() as Locale;
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<HighlightRect | null>(null);
  const [viewport, setViewport] = useState({ w: 1024, h: 768 });

  const step = TOUR_STEPS[stepIdx] ?? TOUR_STEPS[0];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === TOUR_STEPS.length - 1;

  // Reset step to 0 whenever opened
  useEffect(() => {
    if (open) setStepIdx(0);
  }, [open]);

  const measureTarget = useCallback(() => {
    if (!open) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ w: vw, h: vh });

    const el = findVisibleElement(step.selectors);
    if (!el) {
      setRect(null);
      return;
    }

    const r = el.getBoundingClientRect();
    const pad = 6;
    const clampedTop = Math.max(8, r.top - pad);
    const clampedLeft = Math.max(8, r.left - pad);
    const clampedBottom = Math.min(vh - 8, r.bottom + pad);
    const clampedRight = Math.min(vw - 8, r.right + pad);

    if (clampedBottom <= clampedTop || clampedRight <= clampedLeft) {
      setRect(null);
      return;
    }

    setRect({
      top: clampedTop,
      left: clampedLeft,
      width: clampedRight - clampedLeft,
      height: clampedBottom - clampedTop,
    });
  }, [open, step.selectors]);

  // Smooth scroll element into view when step changes
  useEffect(() => {
    if (!open) return;
    const el = findVisibleElement(step.selectors);
    if (el) {
      const isMobile = window.innerWidth < 640;
      const r = el.getBoundingClientRect();
      if (isMobile) {
        // Position target below 56px sticky header so it stays visible above bottom tour sheet
        const targetY = Math.max(0, window.scrollY + r.top - 72);
        window.scrollTo({ top: targetY, behavior: "smooth" });
      } else if (r.height > window.innerHeight * 0.55) {
        const targetY = Math.max(0, window.scrollY + r.top - 80);
        window.scrollTo({ top: targetY, behavior: "smooth" });
      } else {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    // Measure immediately and after smooth scroll settles
    measureTarget();
    const t1 = window.setTimeout(measureTarget, 180);
    const t2 = window.setTimeout(measureTarget, 420);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [open, stepIdx, step.selectors, measureTarget]);

  // Keep highlight locked on scroll & resize
  useEffect(() => {
    if (!open) return;
    let rafId = 0;
    const onUpdate = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measureTarget);
    };
    window.addEventListener("scroll", onUpdate, { passive: true });
    window.addEventListener("resize", onUpdate);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onUpdate);
      window.removeEventListener("resize", onUpdate);
    };
  }, [open, measureTarget]);

  // Keyboard shortcuts (Escape / ArrowLeft / ArrowRight)
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") {
        setStepIdx((prev) =>
          prev < TOUR_STEPS.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === "ArrowLeft") {
        setStepIdx((prev) => (prev > 0 ? prev - 1 : prev));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const desktopCardStyle = useMemo<React.CSSProperties | undefined>(() => {
    if (viewport.w < 640) return undefined;
    const cardW = 410;
    const cardH = 265;
    const margin = 16;

    if (!rect) {
      return {
        top: Math.max(80, (viewport.h - cardH) / 2),
        left: Math.max(margin, (viewport.w - cardW) / 2),
        width: cardW,
      };
    }

    const spaceBelow = viewport.h - (rect.top + rect.height);
    const spaceAbove = rect.top;

    // Prefer placing directly below highlighted section
    if (spaceBelow >= cardH + margin) {
      const left = Math.min(
        Math.max(margin, rect.left),
        viewport.w - cardW - margin
      );
      return {
        top: rect.top + rect.height + 12,
        left,
        width: cardW,
      };
    }

    // Otherwise place directly above highlighted section
    if (spaceAbove >= cardH + margin) {
      const left = Math.min(
        Math.max(margin, rect.left),
        viewport.w - cardW - margin
      );
      return {
        top: Math.max(margin, rect.top - cardH - 12),
        left,
        width: cardW,
      };
    }

    // Tall element (e.g. Loadout or right sticky Stats panel): float in opposite corner
    const targetIsRight = rect.left > viewport.w * 0.45;
    return {
      bottom: 24,
      left: targetIsRight ? 24 : Math.max(24, viewport.w - cardW - 24),
      width: cardW,
    };
  }, [rect, viewport]);

  if (!open) return null;

  const progressPct = ((stepIdx + 1) / TOUR_STEPS.length) * 100;

  return (
    <div className="fixed inset-0 z-50">
      {/* Click outside to dismiss */}
      <div
        className="fixed inset-0 bg-transparent"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Crisp Spotlight Cutout Frame */}
      {rect ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 rounded-xl border-2 border-[#e5a93b] transition-all duration-200"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: "0 0 0 9999px rgba(5, 7, 11, 0.74)",
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 bg-black/75"
        />
      )}

      {/* Floating Tour Dialog Card (Docked Bottom Sheet on Mobile, Smart Floating on Desktop) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={step.title[locale]}
        style={desktopCardStyle}
        className="pb-safe fixed inset-x-3 bottom-3 z-[60] rounded-2xl border border-[#2f364b] bg-[#12151e] p-4 shadow-2xl sm:inset-x-auto sm:bottom-auto sm:rounded-xl sm:p-5"
      >
        {/* Top Meta + Close */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#211d15] px-2 py-0.5 font-mono text-[11px] font-bold text-[#e5a93b]">
            <Compass className="h-3 w-3" />
            {locale === "id"
              ? `Langkah ${stepIdx + 1} / ${TOUR_STEPS.length}`
              : `Step ${stepIdx + 1} / ${TOUR_STEPS.length}`}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={locale === "id" ? "Tutup tur" : "Close tour"}
            className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-md text-[#8b93a8] transition hover:bg-[#1f2433] hover:text-[#f4f6fa]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Flat Progress Bar */}
        <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-[#1f2433]">
          <div
            className="h-full bg-[#e5a93b] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Step Content */}
        <h3 className="mt-3 font-display text-sm font-bold text-[#f4f6fa] sm:text-base">
          {step.title[locale]}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#c5cbdc] sm:text-[13px]">
          {step.body[locale]}
        </p>

        {/* Pro Tip Callout */}
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#242938] bg-[#181c27] px-3 py-2 text-[11px] text-[#9ca3b8]">
          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e5a93b]" />
          <span>{step.tip[locale]}</span>
        </div>

        {/* Navigation Controls */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isFirst ? (
              <button
                type="button"
                onClick={onClose}
                className="min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#8b93a8] transition hover:text-[#f4f6fa]"
              >
                {locale === "id" ? "Lewati" : "Skip"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIdx((prev) => Math.max(0, prev - 1))}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#2a3042] bg-[#181c27] px-3 py-1.5 text-xs font-semibold text-[#d1d5e2] transition hover:border-[#3b435c] hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {locale === "id" ? "Kembali" : "Back"}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isLast && (
              <Link
                href="/guide"
                onClick={onClose}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#2a3042] bg-[#181c27] px-3 py-1.5 text-xs font-semibold text-[#f4f6fa] transition hover:border-[#e5a93b]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#e5a93b]" />
                {locale === "id" ? "Panduan" : "Full Guide"}
              </Link>
            )}

            <button
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else setStepIdx((prev) => prev + 1);
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#e5a93b] px-3.5 py-1.5 text-xs font-bold text-[#0b0d12] transition hover:bg-[#f0ba52]"
            >
              {isLast
                ? locale === "id"
                  ? "Selesai"
                  : "Finish"
                : locale === "id"
                  ? "Lanjut"
                  : "Next"}
              {!isLast && <ArrowRight className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
