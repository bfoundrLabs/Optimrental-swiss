import type { Metadata } from "next";
import { Geist, Geist_Mono, Host_Grotesk } from "next/font/google";
import "../globals.css";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { notFound } from 'next/navigation';
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
    preload: false,
});

const hostGrotesk = Host_Grotesk({
    variable: "--font-host",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
    preload: false,
});

export const metadata: Metadata = {
    metadataBase: new URL('https://www.optimrental.ch'),
    title: "Optimrental - Car Rental & Shuttle",
    description: "Affordable rates • Top-notch service • Switzerland",
    icons: {
        // iPhones only accept a PNG here and round the corners themselves.
        icon: [{ url: '/favicon.ico?v=2', sizes: '48x48' }, { url: '/icon.svg?v=2', type: 'image/svg+xml', sizes: 'any' }],
        apple: '/apple-touch-icon.png?v=2',
    }
};

export default async function LocaleLayout({
    children,
    params
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    if (!routing.locales.includes(locale as any)) {
        notFound();
    }

    setRequestLocale(locale);
    const messages = await getMessages();

    return (
        <html lang={locale} className="scroll-smooth" data-scroll-behavior="smooth" suppressHydrationWarning>
            <body className={`${geistSans.variable} ${geistMono.variable} ${hostGrotesk.variable} antialiased min-h-screen bg-slate-50 text-slate-900`} suppressHydrationWarning>
                <NextIntlClientProvider messages={messages}>
                    {children}
                    <Toaster />
                </NextIntlClientProvider>
            </body>
        </html>
    );
}
