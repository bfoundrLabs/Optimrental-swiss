import type { Vehicle } from "@/types";

export function vehicleSlug(v: Pick<Vehicle, "id" | "name">) {
  const name = v.name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${name}-${v.id.slice(0, 8)}`;
}

export function vehicleImages(v: Vehicle): string[] {
  if (v.images && v.images.length > 0) return v.images;
  return v.image_url ? [v.image_url] : [];
}

const DE: Record<string, string> = {
  Automatic: "Automatik",
  Manual: "Schaltgetriebe",
  Petrol: "Benzin",
  Electric: "Elektrisch",
  "GPS Navigation": "GPS-Navigation",
  "Premium Audio": "Premium-Audio",
  AC: "Klimaanlage",
};
const EN: Record<string, string> = { AC: "Air conditioning" };

/** Translates the fixed values that the admin area stores in English. */
export function translateValue(value: string, locale: string) {
  return (locale === "de" ? DE[value] : EN[value]) ?? value;
}

export function formatPrice(amount: number) {
  return `CHF ${amount}`;
}

export function vehicleHref(v: Pick<Vehicle, "id" | "name">) {
  return `/vehicles/${vehicleSlug(v)}`;
}

export const KINDS = ["car", "van", "motorhome", "cargo"] as const;
export type Kind = (typeof KINDS)[number];

export function vehicleKind(v: Pick<Vehicle, "name" | "seat_count">): Kind {
  if (/motorhome|wohnmobil|camper/i.test(v.name)) return "motorhome";
  if (/cargo|kastenwagen|transporter/i.test(v.name)) return "cargo";
  return (v.seat_count ?? 5) > 5 ? "van" : "car";
}

/** The part of a vehicle that tiles and the booking panel need. */
export type VehicleCard = { id: string; name: string; price: number; images: string[]; kind: Kind; facts: string[] };

/** "yyyy-MM-dd" to a local date; anything else, and dates in the past, are dropped. */
export function toDate(text?: string | null) {
  if (!text || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return undefined;
  const date = new Date(`${text}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today ? date : undefined;
}

export const clampDays = (n: number) => Math.min(30, Math.max(1, Math.round(n) || 1));
