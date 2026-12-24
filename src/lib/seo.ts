import type { Metadata } from "next";
import { SITE } from "@/lib/site";

/** Title, description, canonical, hreflang and share tags for one page. `path` starts with "/" or is empty. */
export function pageMetadata({
  locale, path = "", title, description, image,
}: { locale: string; path?: string; title: string; description: string; image?: string }): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { de: `/de${path}`, en: `/en${path}`, "x-default": `/de${path}` },
    },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      locale: locale === "de" ? "de_CH" : "en_GB",
      url: `/${locale}${path}`,
      title,
      description,
      images: image ? [image] : undefined,
    },
    twitter: { card: "summary_large_image" },
  };
}
