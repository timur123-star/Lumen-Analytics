"use client";

import * as React from "react";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";

import { ThemeProvider } from "@/components/theme-provider";
import { LocaleProvider } from "@/components/locale-provider";
import { RadialThemeProvider } from "@/components/radial-theme";
import { NavProgress } from "@/components/nav-progress";
import type { Locale } from "@/lib/i18n/locales";

export function Providers({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale: Locale;
}) {
  return (
    <SessionProvider>
      <LocaleProvider initialLocale={locale}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <RadialThemeProvider>
            <React.Suspense fallback={null}>
              <NavProgress />
            </React.Suspense>
            {children}
            <Toaster
              position="bottom-right"
              theme="system"
              richColors
              closeButton
              toastOptions={{
                classNames: {
                  toast:
                    "border border-border/70 bg-popover text-popover-foreground shadow-xl rounded-xl",
                  description: "text-muted-foreground",
                },
              }}
            />
          </RadialThemeProvider>
        </ThemeProvider>
      </LocaleProvider>
    </SessionProvider>
  );
}
