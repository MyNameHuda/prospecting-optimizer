import { setRequestLocale } from "next-intl/server";
import { getMirahezeDataset } from "@/lib/miraheze-data";
import { GuideContent } from "@/components/guide/GuideContent";

export default async function GuidePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const dataset = getMirahezeDataset();

  const summary = {
    totalItems:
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
      dataset.permanentBuffs.length,
    pans: dataset.pans.length,
    shovels: dataset.shovels.length,
    equipment: dataset.equipment.length,
    museumOres: dataset.museumOres.length,
    syncedAt: dataset.syncedAt,
  };

  return <GuideContent summary={summary} />;
}
