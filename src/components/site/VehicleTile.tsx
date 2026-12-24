"use client";

import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { Link } from "@/i18n/routing";
import { formatPrice, vehicleHref, type VehicleCard } from "@/lib/vehicle-format";
import { BookButton } from "./Booking";
import FleetImage from "./FleetImage";
import VehicleName from "./VehicleName";

export default function VehicleTile({ vehicle: v, sizes, className = "" }: { vehicle: VehicleCard; sizes: string; className?: string }) {
  const t = useTranslations("Site.fleet");
  return (
    <div className={`s-tile aspect-[4/3] lg:aspect-auto lg:h-[clamp(340px,33vw,470px)] ${className}`}>
      <FleetImage src={v.images[0]} alt={v.name} sizes={sizes} className="pic" />
      {v.images[1] && v.kind !== "motorhome" && <FleetImage src={v.images[1]} alt="" sizes={sizes} className="pic second" />}
      <Link href={vehicleHref(v)} className="absolute inset-0 z-[2] flex flex-col justify-end rounded-[22px] p-5 pr-20 !-outline-offset-4 lg:p-6 lg:pr-24">
        <h3 className="s-h3"><VehicleName name={v.name} /></h3>
        <p className="mt-1.5 text-[16px] whitespace-nowrap text-white/90"><span className="font-semibold text-white">{formatPrice(v.price)}</span> {t("perDay")}, {v.facts[0]}<span className="hidden xl:inline">{v.facts[1] && `, ${v.facts[1]}`}</span></p>
      </Link>
      <BookButton id={v.id} label={t("bookName", { name: v.name })} className="absolute right-4 bottom-4 z-[3] grid size-13 place-items-center rounded-full bg-sun text-ink transition-transform duration-300 hover:rotate-90 lg:right-5 lg:bottom-5"><Plus className="size-6" aria-hidden /></BookButton>
    </div>
  );
}
