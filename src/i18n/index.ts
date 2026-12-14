import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { resources } from "./locales";
import {
  detectLanguage,
  setStoredLanguage,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from "./language";

const syncDocumentLanguage = (language: string) => {
  if (typeof document === "undefined") return;
  document.documentElement.lang = language;
};

void i18n.use(initReactI18next).init({
  resources,
  lng: detectLanguage(),
  fallbackLng: "en",
  supportedLngs: SUPPORTED_LANGUAGES.map((language) => language.code),
  defaultNS: "translation",
  // All resources are bundled, so initialize synchronously and avoid a
  // first-paint flash of translation keys.
  initAsync: false,
  interpolation: {
    escapeValue: false,
  },
  returnNull: false,
});

i18n.on("languageChanged", (language) => {
  syncDocumentLanguage(language);
});

syncDocumentLanguage(i18n.resolvedLanguage ?? i18n.language);

/**
 * Switches the active language and remembers the choice for the next visit.
 */
export const changeLanguage = async (
  language: SupportedLanguage,
): Promise<void> => {
  setStoredLanguage(language);
  await i18n.changeLanguage(language);
};

export {
  LANGUAGE_STORAGE_KEY,
  normalizeLanguage,
} from "./language";
export type { SupportedLanguage } from "./language";
export { SUPPORTED_LANGUAGES };
export default i18n;
