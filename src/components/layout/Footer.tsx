import { ExternalLink } from "lucide-react";
import type { Locale } from "@/types/optimizer";

export function Footer({
  locale,
  syncedAt,
}: {
  locale: Locale;
  syncedAt: string;
}) {
  const formattedDate = new Date(syncedAt).toLocaleDateString(
    locale === "id" ? "id-ID" : "en-US",
    { year: "numeric", month: "short", day: "numeric" }
  );

  return (
    <footer className="mt-10 border-t border-[#242938] bg-[#0b0d12] pb-20 sm:mt-16 sm:pb-0">
      <div className="mx-auto flex max-w-[1380px] flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-[#6c748a] sm:flex-row sm:px-6">
        <p>
          <span className="font-semibold text-[#9ca3b8]">
            Prospecting! Optimizer
          </span>{" "}
          ·{" "}
          {locale === "id"
            ? "Formula Golden Rule sesuai Stat Systems Guide"
            : "Golden Rule calculations matching Stat Systems Guide"}
        </p>

        <div className="flex items-center gap-4 font-mono text-[11px]">
          <span>Synced {formattedDate}</span>
          <a
            href="https://prospecting.miraheze.org"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[#9ca3b8] transition hover:text-[#f4f6fa]"
          >
            prospecting.miraheze.org
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
