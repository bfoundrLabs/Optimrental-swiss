import { notFound } from "next/navigation";

/** Unknown addresses get the site's own "not found" page. */
export default function Unknown() {
  notFound();
}
