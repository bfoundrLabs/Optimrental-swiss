"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight } from "lucide-react";
import FleetImage from "./FleetImage";

/** Photos side by side across the full width; swipe, scroll or use the arrows. */
export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const t = useTranslations("Site.vehicle");
  const strip = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const last = images.length - 1;

  const onScroll = () => {
    const el = strip.current!;
    const items = [...el.children] as HTMLElement[];
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) return setCurrent(last);
    const middle = el.scrollLeft + el.clientWidth / 2;
    setCurrent(Math.max(0, items.findIndex((x) => x.offsetLeft + x.offsetWidth > middle)));
  };
  const show = (i: number) => {
    const el = strip.current!;
    const item = el.children[Math.min(last, Math.max(0, i))] as HTMLElement;
    el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2, behavior: "smooth" });
  };
  if (images.length === 0) return null;
  const arrow = "grid size-12 place-items-center rounded-full bg-fog transition-colors enabled:hover:bg-ink enabled:hover:text-white disabled:opacity-35";

  return (
    <div>
      <ul ref={strip} onScroll={onScroll} tabIndex={0} aria-label={t("photos")} className={`relative flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 [scrollbar-width:none] md:gap-4 md:px-[max(40px,calc(50vw-640px))] ${images.length === 1 ? "justify-center" : ""}`}>
        {images.map((src, i) => (
          <li key={src} className={`relative aspect-[4/3] w-[calc(100vw-56px)] shrink-0 snap-center overflow-hidden rounded-[22px] bg-line md:aspect-[3/2] md:w-auto ${images.length === 1 ? "md:h-auto md:!w-full md:max-w-[1280px] md:!aspect-[2/1]" : "md:h-[min(62vh,600px)]"}`}>
            <FleetImage src={src} alt={t("photo", { name, n: i + 1 })} sizes="(min-width: 768px) 1000px, 100vw" preload={i === 0} />
          </li>
        ))}
      </ul>
      {last > 0 && (
        <div className="s-wrap mt-4 flex items-center justify-between">
          <p className="font-medium tabular-nums" aria-live="polite">{t("count", { n: current + 1, total: images.length })}</p>
          <div className="flex gap-2">
            <button type="button" className={arrow} aria-label={t("previous")} disabled={current === 0} onClick={() => show(current - 1)}><ArrowLeft className="size-5" /></button>
            <button type="button" className={arrow} aria-label={t("next")} disabled={current === last} onClick={() => show(current + 1)}><ArrowRight className="size-5" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
