import Image from "next/image";
import { cn } from "@/lib/utils";

/** Optimised vehicle photo. Photos from an unknown host fall back to a plain image instead of failing. */
export default function FleetImage({
  src, alt, sizes, className, preload = false,
}: { src?: string; alt: string; sizes: string; className?: string; preload?: boolean }) {
  if (!src) return null;
  const cls = cn("absolute inset-0 h-full w-full object-cover", className);
  if (!src.startsWith("https://i.ibb.co/")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={cls} loading={preload ? "eager" : "lazy"} />;
  }
  return <Image src={src} alt={alt} fill sizes={sizes} preload={preload} className={cls} />;
}
