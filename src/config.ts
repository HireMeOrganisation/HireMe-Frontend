/**
 * Runtime configuration for the frontend.
 *
 * Deployment-specific settings are served at runtime through `/config.js`,
 * which the backend generates and which assigns `window.__HIREME_CONFIG__`
 * before the app bundle loads. The `VITE_*` variables are only a
 * local-development / non-Docker build fallback; `.env.production` leaves
 * them empty so no deployment configuration is baked into the static bundle.
 */

export type HireMeRuntimeConfig = {
  /** API base URL. An empty string means the API is served from the same origin. */
  apiUrl?: string;
  /** Optional default UI language for first-time visitors (`en`, `de` or `pl`). */
  defaultLanguage?: string;
};

declare global {
  interface Window {
    __HIREME_CONFIG__?: HireMeRuntimeConfig;
  }
}

const runtimeConfig: HireMeRuntimeConfig =
  (typeof window !== "undefined" ? window.__HIREME_CONFIG__ : undefined) ?? {};

const trimTrailingSlashes = (value: string): string =>
  value.replace(/\/+$/, "");

const resolveApiUrl = (): string => {
  // An explicitly configured `apiUrl` always wins, including an empty string
  // (same-origin), which must not fall back to the build-time value.
  if (typeof runtimeConfig.apiUrl === "string") {
    return trimTrailingSlashes(runtimeConfig.apiUrl);
  }
  return trimTrailingSlashes(import.meta.env.VITE_API_URL ?? "");
};

const resolveDefaultLanguage = (): string => {
  if (typeof runtimeConfig.defaultLanguage === "string") {
    return runtimeConfig.defaultLanguage;
  }
  return import.meta.env.VITE_DEFAULT_LANGUAGE ?? "";
};

export const config = {
  apiUrl: resolveApiUrl(),
  defaultLanguage: resolveDefaultLanguage(),
  // Local-dev fallback only; deployments expose the key through the anonymous
  // GET /Auth/GetPublicSettings endpoint instead.
  turnstileSiteKey: import.meta.env.VITE_TURNSTILE_SITE_KEY ?? "",
} as const;
