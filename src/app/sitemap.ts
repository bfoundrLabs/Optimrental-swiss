import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { vehicleHref } from "@/lib/vehicle-format";
import { getVehicles } from "@/lib/vehicles";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["", "/vehicles", "/book", ...(await getVehicles()).map((v) => vehicleHref(v))];
  return paths.flatMap((path) => ["de", "en"].map((locale) => ({
    url: `${SITE.url}/${locale}${path}`,
    alternates: { languages: { de: `${SITE.url}/de${path}`, en: `${SITE.url}/en${path}` } },
  })));
}
