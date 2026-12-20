import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { getMirahezeDataset } from "@/lib/miraheze-data";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import type { Locale } from "@/types/optimizer";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Prospecting! Build Optimizer & Stat Combination Calculator",
    template: "%s | Prospecting! Optimizer",
  },
  description:
    "Find the exact optimal combination of Pans, Shovels, Enchants, 8 Rings, Necklace, Charm, Mutations, 18 Museum Pedestals, Runes & Buffs for Roblox Prospecting! using real Miraheze Wiki data.",
  openGraph: {
    type: "website",
    siteName: "Prospecting! Build Optimizer",
    title: "Prospecting! Build Optimizer & Stat Combination Calculator",
    description:
      "Auto-solve Top 5 optimal Roblox Prospecting! loadouts across 376 live Miraheze Wiki records with exact Golden Rule stats, 18 Museum pedestals, and interactive guide.",
  },
  twitter: {
    card: "summary",
    title: "Prospecting! Build Optimizer",
    description:
      "Bilingual (EN / ID) Roblox Prospecting! build combination calculator & Miraheze catalog.",
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const dataset = getMirahezeDataset();
  const totalSyncedItems =
    dataset.pans.length +
    dataset.shovels.length +
    dataset.equipment.length +
    dataset.panEnchants.length +
    dataset.shovelEnchants.length +
    dataset.equipmentMutations.length +
    dataset.museumOres.length +
    dataset.museumModifiers.length +
    dataset.runes.length +
    dataset.trinkets.length +
    dataset.potions.length +
    dataset.totems.length +
    dataset.permanentBuffs.length;

  return (
    <html
      lang={locale}
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="font-sans antialiased selection:bg-amber-500/30 selection:text-amber-100">
        <NextIntlClientProvider messages={messages}>
          <div className="flex min-h-screen flex-col">
            <Navbar totalSyncedItems={totalSyncedItems} />
            <main className="mx-auto w-full max-w-[1380px] flex-1 px-3.5 py-4 pb-24 sm:px-6 sm:py-6 sm:pb-8">
              {children}
            </main>
            <Footer locale={locale as Locale} syncedAt={dataset.syncedAt} />
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
