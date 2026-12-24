"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { Link } from "@/i18n/routing";
import type { VehicleCard } from "@/lib/vehicle-format";
import BookingFlow from "./BookingFlow";

export const EMPTY = { step: 1, id: "", date: undefined as Date | undefined, days: 1, name: "", email: "", mobile: "", licence: "", nationality: "Switzerland" };
export type BookingState = typeof EMPTY;

type Context = { vehicles: VehicleCard[]; state: BookingState; set: (change: Partial<BookingState>) => void; open: (id?: string) => void };
const BookingContext = createContext<Context | null>(null);

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) throw new Error("useBooking needs BookingProvider");
  return context;
}

/** Keeps the booking while the visitor moves between pages, and shows it in a panel on top of any page. */
export function BookingProvider({ vehicles, children }: { vehicles: VehicleCard[]; children: ReactNode }) {
  const t = useTranslations("Site.book");
  const [shown, setShown] = useState(false);
  const [state, setState] = useState<BookingState>(EMPTY);
  const set = (change: Partial<BookingState>) => setState((s) => ({ ...s, ...change }));
  const open = (id?: string) => {
    if (id) set({ id, step: 2 });
    setShown(true);
  };

  return (
    <BookingContext.Provider value={{ vehicles, state, set, open }}>
      {children}
      <Dialog.Root open={shown} onOpenChange={setShown}>
        <Dialog.Portal>
          <Dialog.Overlay className="s-veil fixed inset-0 z-[60] bg-ink/55" />
          <Dialog.Content
            aria-describedby={undefined}
            onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus(); }}
            className="s-panel site fixed inset-x-0 bottom-0 top-3 z-[61] flex flex-col overflow-hidden rounded-t-[26px] !outline-none md:inset-y-4 md:left-auto md:right-4 md:w-[520px] md:rounded-[26px]"
          >
            <div className="flex items-center justify-between px-5 pt-4 md:px-7 md:pt-6">
              <Dialog.Title className="s-h3">{t("title")}</Dialog.Title>
              <Dialog.Close className="grid size-11 place-items-center rounded-full bg-fog transition-colors hover:bg-ink hover:text-white" aria-label={t("close")}><X className="size-5" /></Dialog.Close>
            </div>
            <BookingFlow onClose={() => setShown(false)} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </BookingContext.Provider>
  );
}

/** A normal link to the booking page that opens the panel instead when scripts are running. */
export function BookButton({ id, children, className = "s-btn", arrow = false, label, onOpen }: { id?: string; children: ReactNode; className?: string; arrow?: boolean; label?: string; onOpen?: () => void }) {
  const { open } = useBooking();
  return (
    <Link
      href={id ? `/book?vehicle=${id}` : "/book"}
      prefetch={false}
      aria-label={label}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        onOpen?.();
        open(id);
      }}
    >
      {children}
      {arrow && <span className="disc"><ArrowUpRight className="size-5" aria-hidden /></span>}
    </Link>
  );
}
