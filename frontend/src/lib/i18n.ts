export const LOCALES = ["uz", "ru", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const isLocale = (value: string): value is Locale => (LOCALES as readonly string[]).includes(value);

/** Saved choice first, then the browser's languages, then Uzbek. */
export function pickLocale(saved: string | undefined, acceptLanguage: string | null): Locale {
  if (saved && isLocale(saved)) return saved;
  for (const part of (acceptLanguage ?? "").split(",")) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (isLocale(code)) return code;
  }
  return "uz";
}
