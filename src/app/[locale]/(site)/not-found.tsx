import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";

export default async function NotFound() {
  const t = await getTranslations("Site.notFound");
  return (
    <div className="s-wrap flex min-h-[80svh] flex-col items-start justify-center pt-28 pb-16">
      <h1 className="s-h1">{t("title")}</h1>
      <p className="mt-5 mb-8 max-w-[34em] text-lg text-soft">{t("text")}</p>
      <Link href="/vehicles" className="s-btn small">{t("cta")}</Link>
    </div>
  );
}
