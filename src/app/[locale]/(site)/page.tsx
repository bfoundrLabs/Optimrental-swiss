import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowUpRight } from "lucide-react";
import lake from "@/assets/photos/alpine-lake.jpg";
import road from "@/assets/photos/hairpin-road.jpg";
import { BookButton } from "@/components/site/Booking";
import FleetImage from "@/components/site/FleetImage";
import VehicleGrid from "@/components/site/VehicleGrid";
import { Link } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { SERVICE_PRICES, SITE } from "@/lib/site";
import { formatPrice, vehicleHref, vehicleImages, vehicleKind } from "@/lib/vehicle-format";
import { getVehicles } from "@/lib/vehicles";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Site.meta" });
  return pageMetadata({ locale, title: t("homeTitle"), description: t("homeDescription"), image: road.src });
}

/** Positions of the interior photos in the motorhome's photo list. */
const ROOMS = [[2, "living"], [5, "dining"], [7, "bed"], [3, "seats"]] as const;

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Site");
  const motorhome = (await getVehicles()).find((v) => vehicleKind(v) === "motorhome");
  const rooms = motorhome ? vehicleImages(motorhome) : [];
  const mail = (subject: string) => `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}`;
  const business = {
    "@context": "https://schema.org", "@type": "AutoRental", name: SITE.name, url: SITE.url, logo: `${SITE.url}/optimrental-logo.png`,
    email: SITE.email, telephone: SITE.phone, areaServed: ["Zürich", "Basel", "Geneva", "Bern", "Lugano", "St. Moritz"],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business) }} />

      <section className="s-frame relative h-svh min-h-[600px] overflow-hidden bg-ink text-white">
        <div className="s-open absolute inset-0"><Image src={road} alt={t("hero.photo")} fill preload placeholder="blur" sizes="100vw" className="object-cover object-[18%_50%] md:object-center" /></div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,14,11,.62)_0%,rgba(8,14,11,.28)_45%,rgba(8,14,11,.1)_58%,rgba(8,14,11,.72)_100%)]" />
        <div className="s-wrap relative flex h-full flex-col justify-between pt-28 pb-8 md:pt-40 md:pb-12">
          <h1 className="s-h1">
            <span className="s-line"><span>{t("hero.line1")}</span></span>{" "}
            <span className="s-line"><span style={{ "--d": ".09s" } as React.CSSProperties}>{t("hero.line2")}</span></span>
          </h1>
          <div className="s-in flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
            <p className="max-w-[27em] text-lg leading-snug">{t("hero.text")}</p>
            <div className="flex flex-wrap gap-3">
              <BookButton arrow>{t("hero.book")}</BookButton>
              <Link href="/#vehicles" className="s-btn plain light">{t("hero.see")}</Link>
            </div>
          </div>
        </div>
      </section>

      <section id="vehicles" className="s-wrap pt-20 pb-20 lg:pt-32 lg:pb-32">
        <h2 className="s-h2 mb-7 lg:mb-9">{t("fleet.title")}</h2>
        <VehicleGrid />
      </section>

      {motorhome && rooms.length > 7 && (
        <section className="bg-fog">
          <div className="s-wrap grid gap-10 py-20 lg:grid-cols-12 lg:gap-8 lg:py-32">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-32">
                <h2 className="s-h2">{t("motorhome.title")}</h2>
                <p className="mt-6 max-w-[34em] text-lg text-soft">{t("motorhome.text")}</p>
                <p className="mt-6 text-lg"><span className="font-semibold">{formatPrice(motorhome.price_per_hour)}</span> {t("fleet.perDay")}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <BookButton id={motorhome.id} arrow>{t("motorhome.book")}</BookButton>
                  <Link href={vehicleHref(motorhome)} className="s-btn plain">{t("motorhome.cta")}</Link>
                </div>
              </div>
            </div>
            <ul className="lg:col-span-8 lg:pl-8">
              {ROOMS.map(([index, name], i) => (
                <li key={name} className="sticky mb-5 last:mb-0" style={{ top: `${104 + i * 16}px` }}>
                  <figure className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-line text-white shadow-[0_-10px_30px_rgba(10,20,15,.12)] lg:aspect-[3/2]">
                    <FleetImage src={rooms[index]} alt={t(`motorhome.${name}Alt`)} sizes="(min-width: 1024px) 840px, 100vw" />
                    <figcaption className="absolute bottom-4 left-4 rounded-full bg-ink px-4 py-1.5 text-[15px] font-medium" aria-hidden>{t(`motorhome.${name}`)}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section id="services" className="s-wrap py-20 lg:py-32">
        <h2 className="s-h2 max-w-[14em]">{t("services.title")}</h2>
        <ul className="mt-10 border-t border-line lg:mt-14">
          {(["rental", "airport", "chauffeur"] as const).map((key) => {
            const title = t(`services.${key}.title`);
            const row = (
              <>
                <span className="s-h2 !text-[clamp(1.6rem,1.2rem+1.4vw,2.4rem)] lg:col-span-5">{title}</span>
                <span className="dim text-soft lg:col-span-4">{t(`services.${key}.text`)}</span>
                <span className="flex items-center justify-between gap-6 lg:col-span-3"><span className="text-lg">{t("services.from")} <span className="font-semibold">{formatPrice(SERVICE_PRICES[key])}</span> {t("fleet.perDay")}</span><ArrowUpRight className="size-6 shrink-0" aria-hidden /></span>
              </>
            );
            const cls = "s-row grid gap-3 border-b border-line py-7 lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-10";
            return <li key={key}>{key === "rental" ? <Link href="/vehicles" className={cls}>{row}</Link> : <a href={mail(title)} className={cls}>{row}</a>}</li>;
          })}
        </ul>
      </section>

      <section className="px-3 pb-3 md:px-5 md:pb-5">
        <div className="relative overflow-hidden rounded-[28px] bg-ink text-white">
          <div className="s-drift absolute inset-0"><Image src={lake} alt="" fill placeholder="blur" sizes="100vw" className="object-cover" /></div>
          <div className="absolute inset-0 bg-ink/25" />
          <div className="relative mx-auto grid max-w-[1320px] gap-10 p-4 pt-14 md:p-10 lg:min-h-[640px] lg:grid-cols-12 lg:items-end">
            <div className="px-2 md:px-0 lg:col-span-7 lg:self-start lg:pt-6">
              <h2 className="s-h2 max-w-[11em] [text-shadow:0_2px_24px_rgba(8,14,11,.45)]">{t("steps.title")}</h2>
              <div className="mt-7"><BookButton arrow>{t("hero.book")}</BookButton></div>
            </div>
            <ol className="s-rise mt-32 rounded-[22px] bg-white p-6 text-ink md:p-8 lg:col-span-5 lg:mt-0">
              {(["one", "two", "three"] as const).map((key, i) => (
                <li key={key} className="grid grid-cols-[34px_1fr] border-t border-line py-5 first:border-0 first:pt-0 last:pb-0"><span className="s-h3 tabular-nums">{i + 1}</span><div><h3 className="s-h3">{t(`steps.${key}.title`)}</h3><p className="mt-1.5 text-soft">{t(`steps.${key}.text`)}</p></div></li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
