import "server-only";
import { cookies, headers } from "next/headers";

import en from "@/messages/en";
import ru from "@/messages/ru";
import uk from "@/messages/uk";
import es from "@/messages/es";

import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  type Locale,
  isLocale,
  normalizeLocale,
} from "./locales";
import type { Dictionary } from "@/messages/en";

const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
  ru,
  uk,
  es,
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

/**
 * Read the active locale from the cookie set by the locale switcher,
 * falling back to the Accept-Language header, then DEFAULT_LOCALE.
 */
export function getServerLocale(): Locale {
  const cookieStore = cookies();
  const fromCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  if (fromCookie && isLocale(fromCookie)) {
    return fromCookie;
  }
  const headerStore = headers();
  const accept = headerStore.get("accept-language") ?? "";
  const first = accept.split(",")[0]?.trim();
  return normalizeLocale(first);
}

export function getServerDictionary(): { locale: Locale; t: Dictionary } {
  const locale = getServerLocale();
  return { locale, t: getDictionary(locale) };
}
