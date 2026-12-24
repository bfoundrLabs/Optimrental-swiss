"use client";

import { useEffect, useRef, useState, type InputHTMLAttributes } from "react";
import { format } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from "lucide-react";
import { de, enGB } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { clampDays, formatPrice } from "@/lib/vehicle-format";
import { SITE } from "@/lib/site";
import { EMPTY, useBooking } from "./Booking";
import FleetImage from "./FleetImage";

/** Saved with the booking in English; only the label is translated. */
const NATIONALITIES: Record<string, string> = {
  Switzerland: "Schweiz", Germany: "Deutschland", France: "Frankreich", Italy: "Italien", Austria: "Österreich",
  "United Kingdom": "Vereinigtes Königreich", USA: "USA", Canada: "Kanada", Other: "Andere",
};

export default function BookingFlow({ onClose }: { onClose: () => void }) {
  const t = useTranslations("Site.book");
  const locale = useLocale();
  const { vehicles, state, set } = useBooking();
  const { step, date, days } = state;
  const vehicle = vehicles.find((v) => v.id === state.id);
  const total = vehicle ? vehicle.price * (days || 1) : 0;
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const sending = useRef(false);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // After a step change the new step starts at its top and is announced.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    heading.current?.focus({ preventScroll: true });
    const area = heading.current?.closest("[data-scroll]");
    if (area && area.scrollHeight > area.clientHeight) area.scrollTo({ top: 0 });
    // On a phone the booking page itself scrolls, not the area inside it.
    if (heading.current && heading.current.getBoundingClientRect().top < 0) heading.current.scrollIntoView({ block: "center", behavior: "instant" });
  }, [step, status]);

  const go = (next: number) => {
    if (next > 1 && !vehicle) return setError(t("needVehicle"));
    if (next > 2 && !date) return setError(t("needDate"));
    setError("");
    set({ step: next });
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 3) return go(step + 1);
    // The ref also stops a fast double click, before the button is disabled.
    if (!vehicle || !date || sending.current) return;
    sending.current = true;
    setError("");
    setStatus("sending");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle_id: vehicle.id,
          customer_name: state.name.trim(),
          customer_email: state.email.trim(),
          licence_no: state.licence.trim(),
          nationality: state.nationality,
          mobile_no: state.mobile.trim(),
          booking_date: format(date, "yyyy-MM-dd"),
          days: days || 1,
          total_price: total,
          vehicle_name: vehicle.name,
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setStatus("done");
    } catch {
      setStatus("idle");
      setError(t("error"));
    } finally {
      sending.current = false;
    }
  }

  const summary = vehicle && [
    date && new Intl.DateTimeFormat(locale === "de" ? "de-CH" : "en-GB", { day: "numeric", month: "short", year: "numeric" }).format(date),
    t("dayCount", { count: days || 1 }),
  ].filter(Boolean).join(", ");

  if (status === "done") {
    return (
      <div role="status" className="s-step flex flex-1 flex-col items-start justify-center px-5 py-12 md:px-7">
        <span className="grid size-16 place-items-center rounded-full bg-sun"><Check className="size-7" aria-hidden /></span>
        <h2 ref={heading} tabIndex={-1} className="s-h2 mt-7 !outline-none">{t("success")}</h2>
        <p className="mt-4 text-soft">{t("successText")}</p>
        <p className="mt-6 font-medium">{vehicle?.name}<br /><span className="font-normal text-soft">{summary}, {formatPrice(total)}</span></p>
        <button type="button" className="s-btn small mt-8" onClick={() => { set(EMPTY); setStatus("idle"); onClose(); }}>{t("finish")}</button>
      </div>
    );
  }

  const text = (key: "name" | "email" | "mobile" | "licence", props: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`b-${key}`} className="s-label">{t(key)}</label>
      <input id={`b-${key}`} name={key} required className="s-field" value={state[key]} onChange={(e) => set({ [key]: e.target.value })} {...props} />
    </div>
  );
  const round = "grid size-12 shrink-0 place-items-center rounded-full bg-fog transition-colors enabled:hover:bg-ink enabled:hover:text-white disabled:opacity-40";

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <ol className="flex gap-2 px-5 pt-4 md:px-7">
        {(["vehicle", "dates", "details"] as const).map((key, i) => (
          <li key={key} className="flex-1">
            <button type="button" onClick={() => go(i + 1)} aria-current={step === i + 1 ? "step" : undefined} className={`w-full border-t-[3px] pt-2 pb-1 text-left text-[15px] transition-colors ${step > i ? "border-sun" : "border-line"} ${step === i + 1 ? "font-semibold" : "text-soft"}`}>{t(`steps.${key}`)}</button>
          </li>
        ))}
      </ol>

      <div data-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-6 pb-8 md:px-7">
        <div key={step} className="s-step">
          <h2 ref={heading} tabIndex={-1} className="s-h3 mb-5 !outline-none">{t(`headings.${step as 1 | 2 | 3}`)}</h2>

          {step === 1 && (vehicles.length === 0 ? <p>{t("empty")} <a className="underline" href={`mailto:${SITE.email}`}>{SITE.email}</a></p> : (
            <ul className="grid gap-2.5">
              {vehicles.map((v) => (
                <li key={v.id}>
                  <button type="button" aria-pressed={v.id === state.id} onClick={() => { setError(""); set({ id: v.id, step: 2 }); }} className={`flex w-full items-center gap-4 rounded-2xl p-2.5 text-left transition-colors ${v.id === state.id ? "bg-ink text-white" : "bg-fog hover:bg-line"}`}>
                    <span className="relative h-[68px] w-24 shrink-0 overflow-hidden rounded-xl bg-line"><FleetImage src={v.images[0]} alt="" sizes="96px" /></span>
                    <span className="min-w-0 flex-1"><span className="block leading-snug font-medium">{v.name}</span><span className={`text-[15px] ${v.id === state.id ? "text-white/75" : "text-soft"}`}>{v.facts.slice(0, 2).join(", ")}</span></span>
                    <span className="pr-1.5 text-right leading-tight font-semibold whitespace-nowrap tabular-nums">{formatPrice(v.price)}<span className="block text-[13px] font-normal opacity-75">{t("perDay")}</span></span>
                  </button>
                </li>
              ))}
            </ul>
          ))}

          {step === 2 && (
            <>
              <div className="rounded-2xl border border-line p-2">
                <Calendar mode="single" selected={date} defaultMonth={date} disabled={{ before: today }} locale={locale === "de" ? de : enGB} onSelect={(d) => { if (d) { setError(""); set({ date: d }); } }} className="w-full [--cell-size:--spacing(10)]" />
              </div>
              <div className="mt-5 flex items-center justify-between gap-4">
                <label htmlFor="b-days" className="font-medium">{t("days")}</label>
                <div className="flex items-center gap-1">
                  <button type="button" className={round} aria-label={t("fewer")} disabled={days <= 1} onClick={() => set({ days: clampDays(days - 1) })}><Minus className="size-4" /></button>
                  <input id="b-days" type="number" inputMode="numeric" min={1} max={30} required value={days || ""} onChange={(e) => set({ days: e.target.value === "" ? 0 : clampDays(Number(e.target.value)) })} onBlur={() => set({ days: clampDays(days) })} className="h-12 w-14 rounded-xl bg-transparent text-center text-xl font-medium tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
                  <button type="button" className={round} aria-label={t("more")} disabled={days >= 30} onClick={() => set({ days: clampDays(days + 1) })}><Plus className="size-4" /></button>
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <div className="grid gap-4">
              {text("name", { autoComplete: "name" })}
              {text("email", { type: "email", autoComplete: "email" })}
              {text("mobile", { type: "tel", autoComplete: "tel" })}
              {text("licence", { autoComplete: "off" })}
              <div>
                <label htmlFor="b-nationality" className="s-label">{t("nationality")}</label>
                <select id="b-nationality" className="s-field" value={state.nationality} onChange={(e) => set({ nationality: e.target.value })}>
                  {Object.entries(NATIONALITIES).map(([en, german]) => <option key={en} value={en}>{locale === "de" ? german : en}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-line px-5 py-4 md:px-7 md:py-5">
        <p role="alert" className={error ? "mb-3 text-[15px] font-medium text-[#b3261e]" : "sr-only"}>{error}</p>
        <div className="flex items-center gap-3">
          {step > 1 && <button type="button" className={round} aria-label={t("back")} onClick={() => go(step - 1)}><ArrowLeft className="size-5" /></button>}
          <p className="min-w-0 flex-1 leading-snug" aria-live="polite">
            {vehicle ? <><span className="block text-xl font-semibold tabular-nums">{formatPrice(total)}</span><span className="block text-[14px] text-soft">{summary}</span></> : <span className="text-[15px] text-soft">{t("noVehicle")}</span>}
          </p>
          <button type="submit" disabled={status === "sending"} className="s-btn small shrink-0">{step < 3 ? <>{t("next")} <ArrowRight className="-ml-1 size-4" aria-hidden /></> : status === "sending" ? t("sending") : t("submit")}</button>
        </div>
      </div>
    </form>
  );
}
