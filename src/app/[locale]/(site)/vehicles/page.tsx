import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import VehicleGrid from "@/components/site/VehicleGrid";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Site.meta" });
  return pageMetadata({ locale, path: "/vehicles", title: t("fleetTitle"), description: t("fleetDescription") });
}

export default async function VehiclesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Site.fleet");
  return (
    <div className="s-wrap pt-32 pb-20 md:pt-40 lg:pb-32">
      <h1 className="s-h1">{t("pageTitle")}</h1>
      <p className="mt-5 mb-9 max-w-[36em] text-lg text-soft">{t("pageText")}</p>
      <VehicleGrid />
    </div>
  );
}
