import Image from "next/image";
import { getTranslations } from "next-intl/server";
import logo from "@/assets/logo-light.png";
import { Link } from "@/i18n/routing";
import { SITE } from "@/lib/site";

export default async function Footer() {
  const t = await getTranslations("Site");
  return (
    <footer id="contact" className="bg-ink text-white">
      <div className="s-wrap pt-20 pb-10 lg:pt-28">
        <h2 className="s-h2 max-w-[16em]">{t("contact.title")}</h2>
        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12">
          <a href={`mailto:${SITE.email}`} className="group text-[clamp(1.5rem,1rem+2.4vw,2.75rem)] leading-tight font-medium tracking-[-.03em] text-sun lg:col-span-6"><span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_2px] bg-right-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 group-hover:bg-[length:0_2px]">{SITE.email}</span></a>
          <div className="lg:col-span-2"><p className="text-white/65">{t("contact.phone")}</p><a href={`tel:${SITE.phone}`} className="inline-block py-1 text-lg font-medium hover:text-sun">{SITE.phone}</a></div>
          <div className="lg:col-span-4"><p className="text-white/65">{t("contact.area")}</p><p className="py-1 text-lg font-medium">{t("contact.cities")}</p></div>
        </div>
        <div className="mt-20 flex flex-col gap-8 border-t border-white/15 pt-8 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="/" aria-label={t("nav.home")} className="basis-full transition-opacity hover:opacity-80 sm:basis-auto"><Image src={logo} alt="Optimrental" sizes="120px" className="h-[68px] w-auto" /></Link>
            <Link href="/vehicles" className="py-2 hover:text-sun">{t("nav.fleet")}</Link>
            <Link href="/#services" className="py-2 hover:text-sun">{t("nav.services")}</Link>
            <Link href="/book" className="py-2 hover:text-sun">{t("nav.book")}</Link>
          </div>
          <p className="text-[15px] text-white/65">© {new Date().getFullYear()} Optimrental. {t("footer.rights")}</p>
          {/* Built by bfoundr · Grown by 7raa */}
          <div className="c16 on-dark self-start xl:self-auto"><a href="https://bfoundr.com" target="_blank" rel="noopener" aria-label="Built by bfoundr">Built by <span className="lg bf">bf<span className="o">o</span>undr</span></a><a href="https://7raa.com" target="_blank" rel="noopener" aria-label="Grown by 7raa">Grown by <span className="lg sr">7RAA</span></a></div>
        </div>
      </div>
    </footer>
  );
}
