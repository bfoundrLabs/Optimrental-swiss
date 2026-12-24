"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import { Dialog } from "radix-ui";
import logo from "@/assets/logo.png";
import { Link, usePathname } from "@/i18n/routing";
import { SITE } from "@/lib/site";
import { BookButton } from "./Booking";

function Languages({ className = "" }: { className?: string }) {
  const t = useTranslations("Site.nav");
  const locale = useLocale();
  const pathname = usePathname();
  return (
    <span role="group" aria-label={t("language")} className={`flex ${className}`}>
      {(["de", "en"] as const).map((l) => (
        <Link key={l} href={pathname} locale={l} lang={l} aria-current={l === locale ? "true" : undefined} aria-label={l === "de" ? "Deutsch" : "English"} className={`grid h-11 min-w-10 place-items-center uppercase ${l === locale ? "font-semibold" : "text-soft hover:text-ink"}`}>{l}</Link>
      ))}
    </span>
  );
}

export default function Header() {
  const t = useTranslations("Site.nav");
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const links = [["/vehicles", t("fleet")], ["/#services", t("services")], ["/#contact", t("contact")]];

  // Out of the way when scrolling down, back as soon as the visitor scrolls up.
  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      if (Math.abs(scrollY - last) < 8) return;
      setHidden(scrollY > last && scrollY > 200);
      last = scrollY;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 ease-out-soft focus-within:translate-y-0 md:px-5 md:pt-5 ${hidden ? "-translate-y-[130%]" : ""}`}>
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between rounded-full bg-white pr-2 pl-5 text-ink shadow-[0_6px_30px_rgba(10,20,15,.12)] md:h-[72px] md:pr-3 md:pl-7">
        <Link href="/" aria-label={t("home")}><Image src={logo} alt="Optimrental" sizes="80px" loading="eager" className="h-12 w-auto md:h-[54px]" /></Link>
        <nav className="hidden items-center gap-9 font-medium lg:flex">
          {links.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1.5px] bg-left-bottom bg-no-repeat py-1.5 transition-[background-size] duration-300 hover:bg-[length:100%_1.5px] aria-[current=page]:bg-[length:100%_1.5px]">{label}</Link>)}
        </nav>
        <div className="flex items-center gap-2 md:gap-4">
          <Languages className="hidden md:flex" />
          {pathname !== "/book" && <BookButton className="s-btn small">{t("book")}</BookButton>}
          <Dialog.Root open={menu} onOpenChange={setMenu}>
            <Dialog.Trigger className="grid size-11 place-items-center rounded-full bg-fog lg:hidden" aria-label={t("menu")}><Menu className="size-5" /></Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Content aria-describedby={undefined} className="s-veil site fixed inset-0 z-[55] flex flex-col !bg-sun p-5 !outline-none">
                <div className="flex justify-between pl-1">
                  <Dialog.Title className="s-h3 self-center">{t("title")}</Dialog.Title>
                  <Dialog.Close className="grid size-12 place-items-center rounded-full bg-ink text-white" aria-label={t("close")}><X className="size-5" /></Dialog.Close>
                </div>
                <nav className="my-auto grid gap-2">
                  {[["/", t("start")], ...links].map(([href, label], i) => <Link key={href} href={href} onClick={() => setMenu(false)} className="s-line s-h1 py-1.5"><span style={{ "--d": `${i * 0.05}s` } as React.CSSProperties}>{label}</span></Link>)}
                </nav>
                <div className="flex items-center justify-between">
                  <a href={`mailto:${SITE.email}`} className="font-medium underline underline-offset-4">{SITE.email}</a>
                  <Languages className="[&_a]:!text-ink" />
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
