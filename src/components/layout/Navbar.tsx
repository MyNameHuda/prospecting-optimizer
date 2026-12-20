"use client";

import { BookOpen, Database, Pickaxe, Sliders } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/types/optimizer";
import { cn } from "@/lib/utils";

export function Navbar({ totalSyncedItems }: { totalSyncedItems: number }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = (nextLocale: Locale) => {
    router.replace(pathname, { locale: nextLocale });
  };

  const isOptimizer = pathname === "/";
  const isCatalog = pathname.startsWith("/catalog");
  const isGuide = pathname.startsWith("/guide");

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#242938] bg-[#0b0d12]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Brand */}
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e5a93b] text-[#0b0d12]">
              <Pickaxe className="h-4 w-4 stroke-[2.5]" />
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate font-display text-sm font-bold tracking-tight text-[#f4f6fa] sm:text-base">
                {t("brand.title")}
              </span>
              <span className="hidden rounded-md border border-[#242938] bg-[#12151e] px-2 py-0.5 font-mono text-[11px] text-[#9ca3b8] md:inline">
                {totalSyncedItems} Miraheze
              </span>
            </div>
          </Link>

          {/* Desktop/Tablet 3-Route Segmented Nav */}
          <nav className="hidden items-center gap-1 rounded-lg border border-[#242938] bg-[#12151e] p-1 sm:flex">
            <Link
              href="/"
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition sm:text-sm",
                isOptimizer
                  ? "bg-[#222738] text-[#f4f6fa]"
                  : "text-[#9ca3b8] hover:text-[#f4f6fa]"
              )}
            >
              <Sliders className="h-3.5 w-3.5" />
              {t("nav.optimizer")}
            </Link>

            <Link
              href="/catalog"
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition sm:text-sm",
                isCatalog
                  ? "bg-[#222738] text-[#f4f6fa]"
                  : "text-[#9ca3b8] hover:text-[#f4f6fa]"
              )}
            >
              <Database className="h-3.5 w-3.5" />
              {t("nav.catalog")}
            </Link>

            <Link
              href="/guide"
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition sm:text-sm",
                isGuide
                  ? "bg-[#222738] text-[#f4f6fa]"
                  : "text-[#9ca3b8] hover:text-[#f4f6fa]"
              )}
            >
              <BookOpen className="h-3.5 w-3.5" />
              {t("nav.guide")}
            </Link>
          </nav>

          {/* Clean EN / ID Switch */}
          <div className="flex shrink-0 items-center rounded-lg border border-[#242938] bg-[#12151e] p-0.5 text-xs font-semibold">
            {(["en", "id"] as Locale[]).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => switchLocale(loc)}
                className={cn(
                  "min-h-[30px] min-w-[36px] rounded-md px-2.5 py-1 uppercase transition",
                  locale === loc
                    ? "bg-[#e5a93b] text-[#0b0d12]"
                    : "text-[#9ca3b8] hover:text-[#f4f6fa]"
                )}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Mobile Native-Style Sticky Bottom Navigation Bar (<640px) */}
      <nav
        aria-label="Mobile navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[#242938] bg-[#0b0d12]/95 px-3 pt-2 backdrop-blur-md sm:hidden"
      >
        <div className="grid grid-cols-3 gap-1.5">
          <Link
            href="/"
            className={cn(
              "flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-1 text-[11px] font-bold transition",
              isOptimizer
                ? "border-[#e5a93b]/50 bg-[#1f1c14] text-[#e5a93b]"
                : "border-[#242938] bg-[#12151e] text-[#9ca3b8]"
            )}
          >
            <Sliders className="h-4 w-4" />
            <span className="truncate">{t("nav.optimizerShort")}</span>
          </Link>

          <Link
            href="/catalog"
            className={cn(
              "flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-1 text-[11px] font-bold transition",
              isCatalog
                ? "border-[#e5a93b]/50 bg-[#1f1c14] text-[#e5a93b]"
                : "border-[#242938] bg-[#12151e] text-[#9ca3b8]"
            )}
          >
            <Database className="h-4 w-4" />
            <span className="truncate">{t("nav.catalogShort")}</span>
          </Link>

          <Link
            href="/guide"
            className={cn(
              "flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-1 text-[11px] font-bold transition",
              isGuide
                ? "border-[#e5a93b]/50 bg-[#1f1c14] text-[#e5a93b]"
                : "border-[#242938] bg-[#12151e] text-[#9ca3b8]"
            )}
          >
            <BookOpen className="h-4 w-4" />
            <span className="truncate">{t("nav.guideShort")}</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
