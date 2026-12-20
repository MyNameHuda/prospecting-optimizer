import { setRequestLocale } from "next-intl/server";
import { getMirahezeDataset } from "@/lib/miraheze-data";
import { MirahezeCatalog } from "@/components/catalog/MirahezeCatalog";

export default async function CatalogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const dataset = getMirahezeDataset();

  return <MirahezeCatalog dataset={dataset} />;
}
