import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";

import { Providers } from "@/components/providers";
import { getServerDictionary, getServerLocale } from "@/lib/i18n/dictionary";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "https://lumen-analytics.app";
  return {
    title: {
      default: t.pageMeta.rootTitle,
      template: "%s · Lumen Analytics",
    },
    description: t.pageMeta.rootDescription,
    metadataBase: new URL(siteUrl),
    applicationName: "Lumen Analytics",
    keywords: [
      "SaaS analytics",
      "MRR dashboard",
      "ARR",
      "churn",
      "NRR",
      "subscription metrics",
      "Next.js portfolio",
      "Lumen Analytics",
      "NOVA Agency",
    ],
    authors: [{ name: "Lumen Analytics", url: siteUrl }],
    creator: "Lumen Analytics",
    publisher: "Lumen Analytics",
    formatDetection: { email: false, address: false, telephone: false },
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title: t.pageMeta.rootTitle,
      description: t.pageMeta.rootDescription,
      type: "website",
      url: siteUrl,
      siteName: "Lumen Analytics",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: t.pageMeta.rootTitle,
      description: t.pageMeta.rootDescription,
      creator: "@lumenanalytics",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: "/favicon.svg",
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f9fc" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d12" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = getServerLocale();
  const { t } = getServerDictionary();
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${sans.variable} ${display.variable} ${mono.variable}`}
    >
      <body className="min-h-screen bg-background font-sans text-foreground">
        <a
          href="#main"
          className="sr-only fixed left-3 top-3 z-[200] rounded-md border border-border/70 bg-card px-3 py-1.5 text-xs font-medium shadow-md focus-visible:not-sr-only focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t.common.skipToMain}
        </a>
        <Providers locale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
