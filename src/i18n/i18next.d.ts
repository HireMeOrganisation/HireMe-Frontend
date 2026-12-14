import "i18next";
import type { EnglishTranslation } from "./locales/en";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: {
      translation: EnglishTranslation;
    };
    returnNull: false;
  }
}
