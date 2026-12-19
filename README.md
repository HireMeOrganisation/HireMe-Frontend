# HireMe! — Frontend Web App

<p align="left">
  <img src="src/assets/logo.png" alt="HireMe! app icon" width="160">
</p>

**HireMe!** is a self-hosted CV application automation platform. This repository contains the **React 19 + TypeScript + Vite + Material UI v9** single-page application that communicates with the HireMe! Backend API.

**HireMe! Mobile** is a dedicated iOS and Android app built as an installable Progressive Web App. Open it at [mobile.hireme.anims.club](https://mobile.hireme.anims.club) — no app store needed — and find its source in [HireMeOrganisation/HireMe-Mobile](https://github.com/HireMeOrganisation/HireMe-Mobile).

---

## Features

- **Spaces (Candidate Profiles):**
  - Switch between **My Spaces** and *(for Ops)* **All Spaces** in a compact table layout (`SpacesList.tsx`), or create new candidate Spaces.
  - Full structured **Profile Data** editor with tabbed sections: Basics & Mailbox (supporting multiple phone numbers and a copyable dedicated forwarding alias), Experience, Education & Certifications, Skills & Projects, and AI Style & Notes.
  - **AI Profile Import:** Upload **PDF, TXT, Markdown, HTML, CSV, JSON, or ZIP** files (or paste raw CV text) and choose either the **Heavy** or **Workhorse** model to auto-populate profile tabs.
  - **Direct AI Profile Chat Editor:** Expandable side drawer with rendered Markdown (`ChatMarkdown.tsx`), model switching (**Heavy** / **Workhorse**), live form updates with a **Changes Applied** callout, **Undo**, and **Save** (globally toggleable from App Configuration via `EnableDirectAiProfileChat`).
- **CV Tracker:**
  - Filterable, searchable application table with inline status switching (`Draft`, `Ready`, `Applied`, `Interviewing`, `Offer`, `Rejected`, `Ghosted`, `Archived`).
  - **AI Listing Import & Scaffold (`ListingImportDialog.tsx`):** Import job listings from a **URL**, **drag-and-drop or `Ctrl+V` / `⌘V` clipboard-pasted screenshots** (with live thumbnail previews), or **PDF/TXT/ZIP** files with **Heavy** / **Workhorse** model selection — plus an inline **Fill from URL** button right inside the Add/Edit application dialog.
  - **Personalized CV Generation (`GeneratedCvPanel.tsx`):** Generate and manage multiple tailored CV versions per employer using either **Heavy → Workhorse** (two-tier blueprint + HTML) or **Workhorse Only** (fast direct generation), with real-time Hangfire polling, **Live A4 HTML Preview**, **Blueprint JSON inspector**, **Print**, and **PDF Download**.
- **Space Mailbox:**
  - View incoming recruiter/employer emails routed to the Space's forwarding alias, mark read/unread, link emails to tracked CV applications, and trigger manual IMAP syncs.
- **Space Access Management:**
  - View Space Owner and Mods; Owners (and Ops) can grant or revoke Mod access.
- **Administration *(Op-Only)*:**
  - **All Spaces:** Browse and access every Space across the instance.
  - **Manage Users:** Create accounts, toggle Op status, ban/unban, enable/disable, force password resets, or delete users.
  - **Hangfire:** Embedded backend Hangfire dashboard iframe authenticated seamlessly via an Op HttpOnly session cookie.
  - **App Configuration:** Toggle login, registration, password reset, Cloudflare Turnstile, invite-only registration (with a shared invite code), Direct AI Profile Chat, configure max upload file size (`0` = unlimited), and configure/discover/test the **Heavy** and **Workhorse** AI model slots.
- **Theme & Account Settings:**
  - Light and Dark color schemes (`src/themes.ts`), avatar cropping (`react-avatar-editor`), password changes, and password recovery flow.
  - **Multilingual UI** in English, German and Polish with a persistent language switcher in the top app bar.

---

## Mobile App (HireMe! Mobile)

**HireMe! Mobile** is a separate, dedicated app for iOS and Android, built as an installable Progressive Web App (PWA) that connects to your own HireMe! server.

- **Open the app:** [mobile.hireme.anims.club](https://mobile.hireme.anims.club)
- **Source code:** [HireMeOrganisation/HireMe-Mobile](https://github.com/HireMeOrganisation/HireMe-Mobile) (`React 19 · TypeScript · Vite · Material UI 9 · vite-plugin-pwa`)
- **Install:** No app store needed. Open the app in Safari or Chrome and add it to your Home Screen (iOS: Share → Add to Home Screen; Android Chrome: Install app). On first launch, enter your server URL (for example `https://hireme.anims.club` or your own instance).
- **What's inside:** Quick Capture on the go (link, screenshot, photo or PDF, plus the Android share sheet from LinkedIn and Indeed), the CV tracker, tailored CVs with preview/share/PDF, the Space mailbox, the profile editor with AI chat, English/German/Polish UI, and an offline app shell.

---

## Tech Stack

| Layer                | Technology                                              |
| -------------------- | ------------------------------------------------------- |
| Framework            | React 19 + TypeScript                                   |
| Build Tool           | Vite 8                                                  |
| UI Library           | Material UI v9 (`@mui/material`, `@mui/icons-material`) |
| Routing              | React Router v8 (`react-router`)                        |
| State Management     | Zustand v5 (`zustand`)                                  |
| API Client           | `@hey-api/openapi-ts` + `@hey-api/client-axios` + Axios |
| Bot Protection       | Cloudflare Turnstile (`@marsidev/react-turnstile`)      |
| Internationalization | i18next + react-i18next (English, German, Polish)       |

---

## Prerequisites

- **Node.js 20+** and **npm**
- A running instance of the **HireMe! Backend API** (default: `http://localhost:5176`)

---

## Configuration

Deployment-specific settings are **not** baked into the static bundle. The backend provides them at runtime:

- **`GET /config.js`** (anonymous, generated by the backend) assigns `window.__HIREME_CONFIG__` before the app bundle loads:

  ```js
  window.__HIREME_CONFIG__ = {
    apiUrl: "https://api.example.com",
    defaultLanguage: "de",
  };
  ```

  - `apiUrl` — base URL of the HireMe! API. An empty string means the API is served from the same origin as the SPA. Trailing slashes are trimmed.
  - `defaultLanguage` — optional default UI language for first-time visitors (`en`, `de` or `pl`). Empty/omitted means auto-detect from the browser.

- **`GET /Auth/GetPublicSettings`** (anonymous) exposes non-secret feature flags and the Cloudflare Turnstile site key (`turnstileSiteKey`, configured on the backend via `Turnstile:SiteKey`). The login and password-reset forms read the site key from there.

`index.html` loads `/config.js` before the application module. `public/config.js` is a stub (`window.__HIREME_CONFIG__ = {};`) used by `npm run dev` and `npm run preview`; in production the backend's dynamic `/config.js` endpoint takes precedence.

### Local-development fallbacks (`VITE_*`)

`VITE_*` variables are inlined by Vite at build time and are only fallbacks for local development or non-Docker builds. `.env.development` keeps local values:

```dotenv
VITE_API_URL=http://localhost:5176
VITE_TURNSTILE_SITE_KEY=YOUR_CLOUDFLARE_TURNSTILE_SITE_KEY
# Optional: en, de or pl. Empty = use the browser language.
VITE_DEFAULT_LANGUAGE=
```

`.env.production` leaves them empty so no deployment configuration is baked into `dist/`:

```dotenv
VITE_API_URL=
VITE_TURNSTILE_SITE_KEY=
VITE_DEFAULT_LANGUAGE=
```

Resolution order (runtime values win, including an explicit empty `apiUrl`):

| Setting            | Runtime source                                 | Build-time fallback                         |
| ------------------ | ---------------------------------------------- | ------------------------------------------- |
| API base URL       | `/config.js` → `apiUrl`                        | `VITE_API_URL` (default `""` = same origin) |
| Default language   | `/config.js` → `defaultLanguage`               | `VITE_DEFAULT_LANGUAGE` (default `""`)      |
| Turnstile site key | `/Auth/GetPublicSettings` → `turnstileSiteKey` | `VITE_TURNSTILE_SITE_KEY` (default `""`)    |

`__APP_VERSION__` is still injected at build time from `package.json` via `vite.config.ts`.

> **Note:** `npm run preview` serves `dist/` statically, including the `public/config.js` stub, so API requests target the preview origin. To preview a production build against the local backend, build with an explicit API URL: `VITE_API_URL=http://localhost:5176 npm run build && npm run preview` (or use `npm run dev`).

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```
   Opens locally on `http://localhost:5173` (ensure `AllowedOrigins` in backend `appsettings.Development.json` includes this origin).

3. **Production build:**
   ```bash
   npm run build
   ```
   Runs `tsc -b && vite build`, outputting static assets to `dist/`. In production, serve `dist/` together with the backend's dynamic `/config.js` (see [Configuration](#configuration)).

4. **Preview production build:**
   ```bash
   npm run preview
   ```

5. **Linting:**
   ```bash
   npm run lint
   ```

---

## Internationalization

The UI ships in **English**, **German** and **Polish**. Translations live in `src/i18n/locales/<language>/` as typed TypeScript modules. English is the source of truth: `de` and `pl` are checked by `tsc` so every English key must exist in both (extra keys, such as language-specific plural forms, are allowed). Keys are namespaced by feature, e.g. `cv.tracker.title` or `common.actions.save`.

The initial language is resolved in this order:

1. The visitor's persisted choice in `localStorage` (`hireme.language`).
2. The instance default language (`en`, `de` or `pl`) from runtime configuration (`defaultLanguage` in `/config.js`, backed by the backend's `Frontend:DefaultLanguage` setting), or `VITE_DEFAULT_LANGUAGE` as a local-dev fallback, if set.
3. The browser's preferred languages.
4. English.

Set the backend's `Frontend:DefaultLanguage` (or `defaultLanguage` in `/config.js`) to `de` (or `en` / `pl`) to pin the first-visit language for your instance; leave it empty to keep automatic browser detection. Users can switch at any time with the globe icon in the top app bar; the choice is persisted and the document `lang` attribute plus Material UI's built-in labels are updated as well.

Because the default language is runtime configuration, changing it does not require rebuilding the frontend — update the backend configuration (or `/config.js`) and reload the page. For local development, `VITE_DEFAULT_LANGUAGE` in `.env.development` still works as a fallback (the dev server restarts automatically when an `.env` file changes).

To add a language:

1. Add `{ code, label, nativeLabel }` to `SUPPORTED_LANGUAGES` in `src/i18n/language.ts`.
2. Create `src/i18n/locales/<code>/` with the same section modules as `locales/en/`.
3. Register the bundle in `src/i18n/locales/index.ts`.
4. Add Material UI's locale object to `MUI_LOCALES` in `src/App.tsx` so built-in component labels are translated too.

---

## Regenerating the Typed API Client

The `src/api/` client is auto-generated from the backend's OpenAPI specification via `@hey-api/openapi-ts` (`openapi-ts.config.ts`). Whenever backend DTOs or endpoints change, ensure the backend is running with `EnableSwagger: true` on `http://localhost:5176` and run:

```bash
npm run scaffold
```

---

## Application Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/login` | Unauthenticated | Login & registration (with optional Turnstile and invite-only code) |
| `/reset-password` | Unauthenticated | Password reset request & confirmation |
| `/settings` | Authenticated | Profile settings, avatar cropper, password change |
| `/dashboard/my-spaces` | Authenticated | Spaces the current user owns or moderates |
| `/dashboard/spaces/new` | Authenticated | Create a new Space |
| `/dashboard/space/:spaceId/cv-tracker` | Space Member / Op | CV Tracker, AI Listing Import, & Personalized CV Panel |
| `/dashboard/space/:spaceId/data` | Space Member / Op | Master Profile editor, AI File Import, & AI Chat Drawer |
| `/dashboard/space/:spaceId/mailbox` | Space Member / Op | Inbound Space Mailbox |
| `/dashboard/space/:spaceId/access` | Space Member / Op | Space Owner & Mod access management |
| `/dashboard/all-spaces` | Op only | Directory of all Spaces |
| `/dashboard/users` | Op only | User management |
| `/dashboard/hangfire` | Op only | Embedded Hangfire dashboard iframe |
| `/dashboard/app-configuration` | Op only | General/security toggles & Heavy/Workhorse AI config |

---

## Project Structure

```text
hire-me/
├── index.html                   # Loads /config.js before the app bundle
├── openapi-ts.config.ts         # OpenAPI SDK generator config
├── public/
│   └── config.js                # Runtime-config stub (overridden by backend /config.js in production)
├── src/
│   ├── api/                     # Auto-generated typed Axios client & DTOs (do not hand-edit)
│   ├── assets/                  # Static brand assets (logo.png)
│   ├── config.ts                # Runtime config (window.__HIREME_CONFIG__) with VITE_* dev fallbacks
│   ├── components/
│   │   ├── AiModelSlotCard.tsx      # Heavy/Workhorse provider config, model picker & connection test
│   │   ├── AvatarCropper.tsx        # Profile avatar upload & crop dialog
│   │   ├── ChatMarkdown.tsx         # Zero-dependency Markdown renderer for AI chat replies
│   │   ├── DashboardSidebar.tsx     # Current Space navigation, Spaces, and Op-only Admin menu
│   │   ├── GeneratedCvPanel.tsx     # Two-tier / Workhorse-only CV generation, preview & PDF download
│   │   ├── ListingImportDialog.tsx  # URL / screenshot (drop + clipboard paste) / file job importer
│   │   ├── Navbar.tsx               # Top app bar, theme toggle, user menu
│   │   ├── ProfileAiChatDrawer.tsx  # Expandable direct AI chat profile editor
│   │   └── SpacesList.tsx           # Compact table view shared by My Spaces & All Spaces
│   ├── helpers/
│   │   └── loadingScreenHelper.ts   # Async loading screen wrapper
│   ├── i18n/
│   │   ├── locales/{en,de,pl}/       # Typed translation modules (en is the source of truth)
│   │   ├── index.ts                  # i18next initialization & language switcher helper
│   │   └── language.ts               # Supported languages, detection & persistence
│   ├── pages/
│   │   ├── Dashboard.tsx            # Authenticated dashboard shell
│   │   ├── Home.tsx / Login.tsx / ResetPassword.tsx / Settings.tsx
│   │   └── dashboard/               # SpaceData, SpaceCvTracker, SpaceMailbox, SpaceAccess,
│   │                                # MySpaces, AllSpaces, CreateSpace, ManageUsers,
│   │                                # AppConfiguration, Hangfire
│   ├── stores/
│   │   ├── userState.ts             # Authenticated user, JWT/Op state, login/logout
│   │   ├── pageState.ts             # Public settings (feature flags, Turnstile key, upload limits) & loading screen
│   │   └── spaceState.ts            # Currently active Space context
│   ├── themes.ts                    # MUI light & dark palette definitions
│   └── App.tsx                      # Root ThemeProvider & route tree
└── package.json
```

---

## Development Notes

- **MUI v9 Strict System Props:** Place layout and typography system props (`alignItems`, `justifyContent`, `flexWrap`, `fontWeight`, `display`) inside `sx={{ ... }}` rather than as top-level props on `Stack`/`Typography`, and use standard `@mui/icons-material` icon names (without legacy `*Outline` suffixes).
- **React 19 ESLint Rules:** Avoid synchronous `setState` inside `useEffect` (`react-hooks/set-state-in-effect` — use async IIFEs with a `cancelled` flag) and avoid mutating refs during render (`react-hooks/refs`).
- **Generated API Client:** Do not hand-edit files in `src/api/`; regenerate them with `npm run scaffold`.
- **Translations:** Never hardcode user-visible text. Add a key to the matching module in `src/i18n/locales/en/`, mirror it in `de` and `pl`, then use `t("namespace.key")`. English keys are type-checked, and `tsc` fails if `de` or `pl` is missing a key.

---

## License

HireMe! Frontend is licensed under the GNU Affero General Public License v3.0 only (`AGPL-3.0-only`). See [LICENSE](LICENSE) for the full license, [LICENSING.md](LICENSING.md) for the license-change policy and commit history, and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) for third-party components.
