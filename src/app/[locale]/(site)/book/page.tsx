import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import road from "@/assets/photos/hairpin-road.jpg";
import BookingPage from "@/components/site/BookingPage";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Site.meta" });
  return pageMetadata({ locale, path: "/book", title: t("bookTitle"), description: t("bookDescription") });
}

export default async function BookPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Site.book");
  return (
    <div className="grid lg:min-h-[max(100svh,820px)] lg:grid-cols-2">
      <div className="relative flex min-h-[300px] items-end overflow-hidden bg-ink text-white">
        <Image src={road} alt="" fill preload placeholder="blur" sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[18%_50%]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,14,11,.1)_30%,rgba(8,14,11,.72))]" />
        <div className="s-wrap relative pt-32 pb-8 lg:pb-14"><h1 className="s-h1">{t("title")}</h1><p className="mt-4 max-w-[28em] text-lg">{t("text")}</p></div>
      </div>
      <div className="mx-auto flex w-full max-w-[640px] flex-col lg:h-[max(100svh,820px)] lg:pt-28"><BookingPage /></div>
    </div>
  );
}
