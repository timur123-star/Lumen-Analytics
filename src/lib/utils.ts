import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import type { Locale } from "@/lib/i18n/locales";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Map our app-internal locale codes to BCP 47 tags that `Intl` understands.
 * The dashboard renders financial data, so we pin a country variant rather
 * than relying on the bare language code (e.g. "ru" → "ru-RU" so currency
 * symbol position and digit grouping match user expectations).
 */
const INTL_LOCALE: Record<Locale, string> = {
  en: "en-US",
  ru: "ru-RU",
  uk: "uk-UA",
  es: "es-ES",
};

const FALLBACK_INTL_LOCALE = INTL_LOCALE.en;

function intlLocale(locale: Locale | undefined): string {
  if (!locale) return FALLBACK_INTL_LOCALE;
  return INTL_LOCALE[locale] ?? FALLBACK_INTL_LOCALE;
}

export function formatCurrency(
  value: number,
  options: { compact?: boolean; currency?: string; locale?: Locale } = {},
) {
  const { compact = false, currency = "USD", locale } = options;
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value);
}

export function formatNumber(value: number, compact = false, locale?: Locale) {
  return new Intl.NumberFormat(intlLocale(locale), {
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatPercent(value: number, fractionDigits = 1) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(fractionDigits)}%`;
}

export function formatRelativeTime(
  date: Date | string | number,
  locale?: Locale,
) {
  const target = new Date(date).getTime();
  const now = Date.now();
  const diff = Math.round((target - now) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["week", 60 * 60 * 24 * 7],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
    ["second", 1],
  ];
  const rtf = new Intl.RelativeTimeFormat(intlLocale(locale), {
    numeric: "auto",
  });
  for (const [unit, seconds] of units) {
    if (Math.abs(diff) >= seconds || unit === "second") {
      return rtf.format(Math.round(diff / seconds), unit);
    }
  }
  return "just now";
}
