import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BookButton } from "@/components/site/Booking";
import Gallery from "@/components/site/Gallery";
import VehicleName from "@/components/site/VehicleName";
import VehicleTile from "@/components/site/VehicleTile";
import { Link } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { formatPrice, translateValue, vehicleHref, vehicleImages, vehicleSlug } from "@/lib/vehicle-format";
import { vehicleCard, vehicleDescription, vehicleSize } from "@/lib/vehicle-text";
import { getVehicles } from "@/lib/vehicles";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  return (await getVehicles()).map((v) => ({ slug: vehicleSlug(v) }));
}

/** The address ends with the start of the vehicle id, so renaming a vehicle keeps old links working. */
async function findVehicle(slug: string) {
  const vehicles = await getVehicles();
  return { vehicles, vehicle: vehicles.find((v) => slug.endsWith(v.id.slice(0, 8))) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const { vehicle: v } = await findVehicle(slug);
  if (!v) return {};
  const t = await getTranslations({ locale, namespace: "Site.meta" });
  return pageMetadata({ locale, path: vehicleHref(v), title: t("vehicleTitle", { name: v.name }), description: t("vehicleDescription", { name: v.name, price: String(v.price_per_hour) }), image: vehicleImages(v)[0] });
}

export default async function VehiclePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const { vehicles, vehicle: v } = await findVehicle(slug);
  if (!v) notFound();
  const t = await getTranslations("Site.vehicle");
  const f = await getTranslations("Site.fleet");
  const images = vehicleImages(v);
  const description = vehicleDescription(v, locale);
  const number = (n: number) => new Intl.NumberFormat(locale === "de" ? "de-CH" : "en-GB").format(n);
  const main = [
    [t("seats"), v.seat_count],
    [t("gearbox"), v.transmission && translateValue(v.transmission, locale)],
    [t("fuel"), v.fuel_type && translateValue(v.fuel_type, locale)],
    [t("year"), v.year],
  ].filter(([, value]) => value);
  const details = [
    [t("size"), vehicleSize(v)],
    [t("weight"), v.curb_weight && `${number(v.curb_weight)} kg`],
    [t("maxWeight"), v.max_gross_weight && `${number(v.max_gross_weight)} kg`],
    [t("euro"), v.euro_class],
  ].filter(([, value]) => value);
  const equipment = [
    // The gearbox is already listed above.
    ...(v.features ?? []).filter((x) => !["Automatic", "Manual"].includes(x)).map((x) => translateValue(x, locale)),
    v.winter_ready && t("winterReady"), v.winter_tires && t("winterTires"), v.studded_tires && t("studded"), v.child_seat_space && t("childSeat"),
  ].filter((x): x is string => !!x);
  const others = vehicles.filter((x) => x.id !== v.id)
    .sort((a, b) => Math.abs((a.seat_count ?? 0) - (v.seat_count ?? 0)) - Math.abs((b.seat_count ?? 0) - (v.seat_count ?? 0))).slice(0, 3);
  const product = {
    "@context": "https://schema.org", "@type": "Product", name: v.name, description, image: images,
    brand: v.manufacturer ? { "@type": "Brand", name: v.manufacturer } : undefined,
    offers: {
      "@type": "Offer", url: `${SITE.url}/${locale}${vehicleHref(v)}`, price: v.price_per_hour, priceCurrency: "CHF", availability: "https://schema.org/InStock",
      businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
      priceSpecification: { "@type": "UnitPriceSpecification", price: v.price_per_hour, priceCurrency: "CHF", unitCode: "DAY" },
    },
  };
  const price = <><span className="text-2xl font-semibold tracking-tight tabular-nums">{formatPrice(v.price_per_hour)}</span> <span className="text-soft">{f("perDay")}</span></>;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(product).replace(/</g, "\\u003c") }} />
      <div className="s-wrap pt-24 md:pt-32">
        <Link href="/vehicles" className="inline-flex min-h-11 items-center gap-2 font-medium text-soft hover:text-ink"><ArrowLeft className="size-4" aria-hidden />{t("back")}</Link>
        <div className="mt-2 mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="s-h1 max-w-[13em] !text-[clamp(2.3rem,1.5rem+3vw,4rem)]"><VehicleName name={v.name} /></h1>
          <div className="hidden shrink-0 items-center gap-7 pb-1 lg:flex"><p>{price}</p><BookButton id={v.id} arrow>{t("book")}</BookButton></div>
        </div>
      </div>
      <Gallery images={images} name={v.name} />
      <div className="s-wrap grid gap-14 py-16 lg:grid-cols-12 lg:gap-8 lg:py-24">
        <div className="lg:col-span-6 lg:pr-10">
          <p className="text-[clamp(1.15rem,1rem+.6vw,1.45rem)] leading-normal tracking-[-.01em]">{description}</p>
          {equipment.length > 0 && (
            <>
              <h2 className="s-h3 mt-12">{t("features")}</h2>
              <ul className="mt-4 flex flex-wrap gap-2">{equipment.map((x) => <li key={x} className="rounded-full bg-fog px-4 py-2">{x}</li>)}</ul>
            </>
          )}
        </div>
        <div className="lg:col-span-6">
          <dl className="grid grid-cols-2 gap-3">
            {main.map(([label, value]) => <div key={String(label)} className="rounded-[20px] bg-fog p-5 lg:p-6"><dt className="text-soft">{label}</dt><dd className="s-h3 mt-6 !text-[clamp(1.35rem,1rem+1.2vw,2rem)]">{value}</dd></div>)}
          </dl>
          {details.length > 0 && (
            <dl className="mt-5">
              {details.map(([label, value]) => <div key={String(label)} className="flex justify-between gap-6 border-b border-line py-3.5"><dt className="text-soft">{label}</dt><dd className="text-right font-medium">{value}</dd></div>)}
            </dl>
          )}
        </div>
      </div>
      {others.length > 0 && (
        <section className="s-wrap pb-24 lg:pb-32">
          <h2 className="s-h2">{t("others")}</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">{others.map((x) => <li key={x.id} className="s-rise"><VehicleTile vehicle={vehicleCard(x, locale)} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" /></li>)}</ul>
        </section>
      )}
      <div className="sticky bottom-0 z-40 flex items-center justify-between border-t border-line bg-white px-5 py-3 lg:hidden"><p>{price}</p><BookButton id={v.id} className="s-btn small">{t("book")}</BookButton></div>
    </>
  );
}
