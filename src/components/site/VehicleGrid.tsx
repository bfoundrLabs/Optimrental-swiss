"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import { KINDS, type Kind } from "@/lib/vehicle-format";
import { SITE } from "@/lib/site";
import { useBooking } from "./Booking";
import VehicleTile from "./VehicleTile";

/** Rows of two and three, so any number of vehicles fills the full width. */
function spans(count: number) {
  const threes = count % 2 ? 1 : count >= 8 ? 2 : 0;
  const rows: number[] = [];
  for (let left = count, t = count === 1 ? 0 : threes; left > 0; ) {
    const size = left === 1 ? 1 : t > 0 && (rows.length % 2 === 1 || left === 3) ? 3 : 2;
    if (size === 3) t--;
    rows.push(size);
    left -= size;
  }
  let wide = false;
  return rows.flatMap((size) => {
    if (size === 1) return ["lg:col-span-12"];
    if (size === 3) return Array(3).fill("lg:col-span-4");
    wide = !wide;
    return wide ? ["lg:col-span-7", "lg:col-span-5"] : ["lg:col-span-5", "lg:col-span-7"];
  });
}

export default function VehicleGrid() {
  const t = useTranslations("Site.fleet");
  const { vehicles } = useBooking();
  const [kind, setKind] = useState<Kind | "all">("all");
  const shown = vehicles.filter((v) => kind === "all" || v.kind === kind);
  const layout = spans(shown.length);
  const kinds = KINDS.filter((k) => vehicles.some((v) => v.kind === k));

  // Tiles glide to their new place where the browser supports it.
  const choose = (next: Kind | "all") => {
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return setKind(next);
    document.startViewTransition(() => flushSync(() => setKind(next)));
  };

  if (vehicles.length === 0) return <p>{t("empty")} <a className="underline" href={`mailto:${SITE.email}`}>{SITE.email}</a></p>;
  return (
    <>
      <div role="group" aria-label={t("filter")} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:px-0">
        {(["all", ...kinds] as const).map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => choose(k)} className={`h-11 shrink-0 rounded-full px-5 font-medium transition-colors ${kind === k ? "bg-ink text-white" : "bg-fog hover:bg-line"}`}>{t(`kinds.${k}`)}</button>
        ))}
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:gap-4">
        {shown.map((v, i) => (
          <li key={v.id} className={`s-rise ${layout[i]}`} style={{ viewTransitionName: `v-${v.id}` }}>
            <VehicleTile vehicle={v} sizes="(min-width: 1024px) 55vw, (min-width: 640px) 50vw, 100vw" />
          </li>
        ))}
      </ul>
    </>
  );
}
