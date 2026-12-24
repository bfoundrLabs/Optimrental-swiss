import { cache } from "react";
import { supabase } from "@/lib/supabase";
import type { Vehicle } from "@/types";

/**
 * All bookable vehicles, highest daily price first.
 * Pages are refreshed in the background: if that refresh fails we throw, so visitors keep the last good page.
 */
export const getVehicles = cache(async (): Promise<Vehicle[]> => {
  const { data, error } = await supabase
    .from("vehicles")
    .select("*")
    .eq("is_available", true)
    .order("price_per_hour", { ascending: false });
  if (error) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw new Error(`Could not load vehicles: ${error.message}`);
    console.error("Could not load vehicles:", error.message);
  }
  return (data as Vehicle[] | null) ?? [];
});
