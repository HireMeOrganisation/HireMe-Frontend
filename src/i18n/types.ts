/**
 * Mirrors the shape of the English source resources but allows a locale to add
 * extra keys (for example Polish plural forms) and only requires that every
 * English key is present.
 */
export type TranslationShape<T> = {
  [K in keyof T]: T[K] extends string ? string : TranslationShape<T[K]>;
} & { [key: string]: unknown };
