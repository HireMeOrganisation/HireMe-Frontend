import { config } from "../config.ts";

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "de", label: "German", nativeLabel: "Deutsch" },
  { code: "pl", label: "Polish", nativeLabel: "Polski" },
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]["code"];

/**
 * Last-resort language when neither the visitor nor the instance configuration
 * picks one. Also used as the i18next fallback resource language.
 */
export const FALLBACK_LANGUAGE: SupportedLanguage = "en";
export const LANGUAGE_STORAGE_KEY = "hireme.language";

export const isSupportedLanguage = (
  value: string | null | undefined,
): value is SupportedLanguage =>
  SUPPORTED_LANGUAGES.some((language) => language.code === value);

/**
 * Normalizes a language tag (`de-AT`, `pl_PL`, …) to a supported code, or
 * returns `null` when the value is empty or unsupported.
 */
export const toSupportedLanguage = (
  value: string | null | undefined,
): SupportedLanguage | null => {
  if (!value?.trim()) return null;
  const base = value.trim().toLowerCase().split(/[-_]/)[0];
  return isSupportedLanguage(base) ? base : null;
};

/**
 * Instance-wide default from runtime config (`defaultLanguage` in `/config.js`,
 * with `VITE_DEFAULT_LANGUAGE` as a local-dev fallback). When set, it wins over
 * the browser language for first-time visitors (a stored user choice still
 * wins over everything). Leave it empty to auto-detect from the browser.
 */
export const getConfiguredDefaultLanguage = (): SupportedLanguage | null => {
  const raw = config.defaultLanguage;
  const parsed = toSupportedLanguage(raw);
  if (raw?.trim() && !parsed && import.meta.env.DEV) {
    console.warn(
      `[i18n] Unsupported default language "${raw}" ` +
        `(set via /config.js or VITE_DEFAULT_LANGUAGE). ` +
        `Use ${SUPPORTED_LANGUAGES.map((language) => language.code).join(", ")} ` +
        `or leave it empty to detect the browser language.`,
    );
  }
  return parsed;
};

export const CONFIGURED_DEFAULT_LANGUAGE = getConfiguredDefaultLanguage();

/**
 * Maps any BCP 47 tag (e.g. `de-AT`, `pl_PL`) to a supported language code.
 */
export const normalizeLanguage = (
  value: string | null | undefined,
): SupportedLanguage => toSupportedLanguage(value) ?? FALLBACK_LANGUAGE;

export const getStoredLanguage = (): SupportedLanguage | null => {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isSupportedLanguage(stored) ? stored : null;
  } catch {
    return null;
  }
};

export const setStoredLanguage = (language: SupportedLanguage): void => {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); ignore.
  }
};

/**
 * Resolution order: persisted user choice → configured default language
 * (`defaultLanguage` from `/config.js`, or `VITE_DEFAULT_LANGUAGE` in local
 * dev) → browser languages → English.
 */
export const detectLanguage = (): SupportedLanguage => {
  const stored = getStoredLanguage();
  if (stored) return stored;

  if (CONFIGURED_DEFAULT_LANGUAGE) return CONFIGURED_DEFAULT_LANGUAGE;

  if (typeof navigator !== "undefined") {
    const candidates = navigator.languages?.length
      ? navigator.languages
      : [navigator.language];
    for (const candidate of candidates) {
      const base = candidate?.toLowerCase().split(/[-_]/)[0];
      if (isSupportedLanguage(base)) return base;
    }
  }

  return FALLBACK_LANGUAGE;
};
