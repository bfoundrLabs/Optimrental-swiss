import type { Vehicle } from "@/types";
import { translateValue, vehicleImages, vehicleKind, type VehicleCard } from "@/lib/vehicle-format";

/**
 * German versions of the descriptions stored in the database (which has English only).
 * `from` is how the English text starts: once the admin rewrites it, the new text is shown instead.
 */
const GERMAN: Record<string, { from: string; text: string }> = {
  "24342ac3": { from: "Travel in elegance", text: "Reisen Sie elegant und komfortabel mit dem Mercedes-Benz V-Class VIP Shuttle. Der Van für gehobene Personentransporte bietet einen geräumigen Innenraum, hochwertige Materialien und ruhiges Fahren mit Automatikgetriebe. Er eignet sich für Flughafentransfers, Geschäftsreisen und besondere Anlässe." },
  "0b1d0d97": { from: "A refined blend", text: "Der Audi S7 Sportback verbindet Luxus und Leistung mit elegantem Design. Quattro-Allradantrieb und Turbomotor sorgen für kräftige Beschleunigung und sichere Strassenlage. Der Innenraum bietet hochwertige Materialien, moderne Technik und ergonomischen Komfort. Ideal für Geschäftsreisen und für alle, die Leistung und Stil schätzen." },
  "fbe861e7": { from: "Spacious Rimor", text: "Geräumiges Rimor Alkoven-Wohnmobil auf Ford Transit Basis, ideal für Familienferien und lange Reisen. Mit Doppelbett über der Fahrerkabine, umbaubarer Sitzecke, Küche mit Herd und Kühlschrank, Bad mit Dusche und WC sowie viel Stauraum. Passend für 4 bis 6 Personen." },
  "44f5f307": { from: "Spacious and reliable passenger van", text: "Geräumiger und zuverlässiger Personenbus für komfortable Gruppenreisen. Der Mercedes-Benz Vito Tourer fährt ruhig, mit kräftigem Dieselmotor und intelligentem 4x4-Antrieb, auch auf langen Strecken und bei wechselnden Strassenverhältnissen. Bequeme Sitze, viel Beinfreiheit und grosse Fenster. Ideal für Familienausflüge, Flughafentransfers und Geschäftsfahrten." },
  f04568f9: { from: "A practical and comfortable", text: "Praktischer und komfortabler Personenbus für Gruppen und lange Strecken. Der Renault Trafic bietet angenehmes Fahrverhalten, einen sparsamen Dieselmotor und einen geräumigen Innenraum mit flexibler Bestuhlung. Grosse Schiebetüren erleichtern den Einstieg, im Heck ist viel Platz für Gepäck." },
  "2b2c8899": { from: "The Fiat Talento", text: "Der Fiat Talento ist ein praktischer Personenbus für Gruppen und den Alltag. Er bietet viel Platz, bequeme Sitze und angenehmes Fahren auf kurzen und längeren Strecken. Grosse Schiebetüren erleichtern den Einstieg, der Dieselmotor ist robust und sparsam. Ideal für kleine Gruppen, Teams und Familien." },
  b87b7e5d: { from: "Built for heavy-duty", text: "Der Fiat Ducato Kastenwagen ist für Transporte und den professionellen Einsatz gebaut. Der grosse Laderaum eignet sich für Waren, Geräte und sperrige Gegenstände. Breite Hecktüren und eine seitliche Schiebetür erleichtern das Be- und Entladen, der sparsame Dieselmotor ist auch auf langen Strecken zuverlässig." },
  "9ae960e1": { from: "Compact, efficient", text: "Kompakt, sparsam und einfach zu fahren: Der Peugeot 206 HDi ist ein praktischer Kleinwagen für den Alltag. Mit seinem zuverlässigen Dieselmotor passt er gut für die Stadt und kurze Ausflüge. Der Innenraum ist bequem und übersichtlich, das Parkieren fällt leicht, und für Passagiere und Gepäck bleibt genug Platz." },
};

export function vehicleDescription(v: Vehicle, locale: string) {
  const german = GERMAN[v.id.slice(0, 8)];
  return locale === "de" && german && v.description?.startsWith(german.from) ? german.text : v.description;
}

/** Sizes are stored in centimetres, for some vehicles in millimetres. */
const metres = (n: number) => (n > 1000 ? n / 1000 : n / 100).toFixed(2);

export function vehicleSize(v: Vehicle) {
  return v.length && v.width && v.height ? `${metres(v.length)} × ${metres(v.width)} × ${metres(v.height)} m` : undefined;
}

export function vehicleCard(v: Vehicle, locale: string): VehicleCard {
  const seats = v.seat_count && (locale === "de" ? `${v.seat_count} Sitze` : `${v.seat_count} seats`);
  return {
    id: v.id, name: v.name, price: v.price_per_hour, images: vehicleImages(v).slice(0, 2), kind: vehicleKind(v),
    facts: [seats, v.transmission && translateValue(v.transmission, locale), v.fuel_type && translateValue(v.fuel_type, locale)].filter((x): x is string => !!x),
  };
}
