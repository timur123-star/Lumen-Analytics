"use client";

import * as React from "react";

import en from "@/messages/en";
import ru from "@/messages/ru";
import uk from "@/messages/uk";
import es from "@/messages/es";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  type Locale,
  isLocale,
} from "@/lib/i18n/locales";
import { format } from "@/lib/i18n/format";
import type { Dictionary } from "@/messages/en";

const DICTIONARIES: Record<Locale, Dictionary> = { en, ru, uk, es };

type LocaleContextValue = {
  locale: Locale;
  t: Dictionary;
  setLocale: (next: Locale) => void;
  format: (template: string, values?: Record<string, string | number>) => string;
};

const LocaleContext = React.createContext<LocaleContextValue | null>(null);

function writeCookie(locale: Locale) {
  if (typeof document === "undefined") return;
  const oneYear = 60 * 60 * 24 * 365;
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${oneYear}; samesite=lax`;
}

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = React.useState<Locale>(initialLocale);

  // Hydrate from cookie / localStorage when the client takes over so that the
  // SSR-painted UI never flashes a different locale than the user picked.
  React.useEffect(() => {
    if (typeof document === "undefined") return;
    const cookieMatch = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${LOCALE_COOKIE}=`));
    const fromCookie = cookieMatch?.split("=")[1];
    if (fromCookie && isLocale(fromCookie) && fromCookie !== locale) {
      setLocaleState(fromCookie);
    }
  }, [locale]);

  // Keep the html lang attribute in sync with the active locale.
  React.useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("lang", locale);
  }, [locale]);

  const setLocale = React.useCallback((next: Locale) => {
    writeCookie(next);
    setLocaleState(next);
    if (typeof window !== "undefined") {
      // Reload so server components re-render in the new language.
      window.setTimeout(() => window.location.reload(), 30);
    }
  }, []);

  const value = React.useMemo<LocaleContextValue>(
    () => ({
      locale,
      t: DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE],
      setLocale,
      format,
    }),
    [locale, setLocale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = React.useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used inside <LocaleProvider>");
  }
  return ctx;
}

/** Convenience hook returning just the dictionary. */
export function useT(): Dictionary {
  return useLocale().t;
}
