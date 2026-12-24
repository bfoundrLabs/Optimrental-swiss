"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/routing";
import { clampDays, toDate } from "@/lib/vehicle-format";
import { useBooking, type BookingState } from "./Booking";
import BookingFlow from "./BookingFlow";

/** The same booking steps on their own page, for direct links such as /book?vehicle=…&date=2027-01-15&days=2 */
export default function BookingPage() {
  const { vehicles, set } = useBooking();
  const router = useRouter();

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const change: Partial<BookingState> = {};
    const vehicle = vehicles.find((v) => v.id === query.get("vehicle"));
    const date = toDate(query.get("date"));
    if (vehicle) Object.assign(change, { id: vehicle.id, step: date ? 3 : 2 });
    if (date) change.date = date;
    if (query.has("days")) change.days = clampDays(Number(query.get("days")));
    if (Object.keys(change).length) set(change);
    // Read once, when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <BookingFlow onClose={() => router.push("/")} />;
}
