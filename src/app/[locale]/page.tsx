import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { getMirahezeDataset } from "@/lib/miraheze-data";
import { OptimizerWorkbench } from "@/components/optimizer/OptimizerWorkbench";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const dataset = getMirahezeDataset();

  return (
    <Suspense
      fallback={
        <div className="surface-card h-96 animate-pulse rounded-xl p-8" />
      }
    >
      <OptimizerWorkbench dataset={dataset} />
    </Suspense>
  );
}
