import { setRequestLocale } from "next-intl/server";
import { BookingProvider } from "@/components/site/Booking";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import { routing } from "@/i18n/routing";
import { vehicleCard } from "@/lib/vehicle-text";
import { getVehicles } from "@/lib/vehicles";

/** Pages are ready made and refreshed in the background, so changes in the admin area show after about a minute. */
export const revalidate = 60;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const vehicles = (await getVehicles()).map((v) => vehicleCard(v, locale));
  return (
    <div className="site overflow-x-clip">
      <BookingProvider vehicles={vehicles}>
        <Header />
        <main>{children}</main>
        <Footer />
      </BookingProvider>
    </div>
  );
}
