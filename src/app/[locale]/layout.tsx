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
        icon: [{ url: '/optimrental-logo.png', type: 'image/png' }],
        shortcut: '/favicon.ico',
        apple: '/optimrental-logo.png',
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
            <head>
                <link rel="icon" type="image/png" href="/optimrental-logo.png" />
                <link rel="shortcut icon" type="image/png" href="/favicon.ico" />
                <link rel="apple-touch-icon" href="/optimrental-logo.png" />
            </head>
            <body className={`${geistSans.variable} ${geistMono.variable} ${hostGrotesk.variable} antialiased min-h-screen bg-slate-50 text-slate-900`} suppressHydrationWarning>
                <NextIntlClientProvider messages={messages}>
                    {children}
                    <Toaster />
                </NextIntlClientProvider>
            </body>
        </html>
    );
}
