export const LOCALES = ["en", "ru", "uk", "es"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_COOKIE = "NEXT_LOCALE";

export const LOCALE_NAMES: Record<
  Locale,
  {
    label: string;
    native: string;
    /** Country flag emoji (e.g. "🇬🇧"). */
    flag: string;
    /** Two-letter region code shown when the user opts out of emoji. */
    code: string;
    htmlLang: string;
    aiName: string;
  }
> = {
  en: {
    label: "English",
    native: "English",
    flag: "🇬🇧",
    code: "EN",
    htmlLang: "en",
    aiName: "English",
  },
  ru: {
    label: "Russian",
    native: "Русский",
    flag: "🇷🇺",
    code: "RU",
    htmlLang: "ru",
    aiName: "Russian",
  },
  uk: {
    label: "Ukrainian",
    native: "Українська",
    flag: "🇺🇦",
    code: "UA",
    htmlLang: "uk",
    aiName: "Ukrainian",
  },
  es: {
    label: "Spanish",
    native: "Español",
    flag: "🇪🇸",
    code: "ES",
    htmlLang: "es",
    aiName: "Spanish",
  },
};

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" && (LOCALES as readonly string[]).includes(value)
  );
}

export function normalizeLocale(value: string | undefined | null): Locale {
  if (!value) return DEFAULT_LOCALE;
  const normalized = value.split("-")[0]?.toLowerCase();
  return isLocale(normalized) ? normalized : DEFAULT_LOCALE;
}
