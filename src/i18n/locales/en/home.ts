const home = {
  hero: {
    titleLine1: "Fight fire",
    titleAccent: "with fire.",
    subtitle:
      "Employers use software to filter you out. HireMe! writes a CV for each job, keeps track of where you applied and collects the replies.",
    selfHosted: "It's open source, and you run it on your own server.",
    openDashboard: "Open dashboard",
    getStarted: "Get started",
  },
  steps: {
    profile: {
      title: "Set up your profile once",
      paragraph1:
        "Import a CV you already have (PDF, TXT, Markdown, HTML or ZIP), then edit it by chatting with the AI. If a rewrite is worse, undo it.",
      paragraph2:
        "Each candidate gets their own Space with its own forwarding address. Forward employer emails there and they're linked to the matching application.",
      imageAlt: "A candidate Space with the AI profile editor and mailbox",
    },
    job: {
      title: "Paste in the job",
      paragraph1:
        "Give it a link, a screenshot from your clipboard or a file. HireMe! reads the listing and fills in the application for you.",
      paragraph2:
        "Status, salary and recruiter contact stay together, from draft through applied and interviewing to offer.",
      imageAlt: "The CV tracker and job listing importer",
    },
    cv: {
      title: "Get a CV written for that employer",
      paragraph1:
        "A larger model plans what to emphasise and how the page should look. A faster one builds it. You can also use only the fast one while you iterate.",
      paragraph2:
        "You get an A4 PDF that applicant tracking systems can read, based on your real experience. Every version is kept.",
      imageAlt: "The two-model CV generation pipeline",
    },
  },
  details: {
    title: "Running it yourself",
    ai: {
      term: "Your choice of AI",
      text: "OpenAI-compatible APIs (OpenAI, OpenRouter, Ollama, LiteLLM), OpenCode Go in both OpenAI and Anthropic formats, or Antigravity's local agy CLI.",
    },
    agentic: {
      term: "Agentic tools",
      text: "OpenCode Go models can page through PDFs, search ZIPs, fetch job links and check their own JSON and CV HTML over several turns.",
    },
    sharedSpaces: {
      term: "Shared Spaces",
      text: "Owners and Mods can share a Space. Administration (all Spaces, users, Hangfire and app settings) is for Ops only.",
    },
    backgroundJobs: {
      term: "Background jobs",
      text: "Hangfire, backed by PostgreSQL, runs CV generation and inbox sync. Ops can inspect it in the built-in dashboard.",
    },
    security: {
      term: "Security",
      text: "API keys and mail credentials never leave the backend. Argon2 hashing, RSA-signed tokens, user bans and optional Turnstile.",
    },
    browserSettings: {
      term: "Settings in the browser",
      text: "Discover and test models, switch between them, set upload limits and turn profile chat on or off.",
    },
  },
  mobile: {
    openApp: "Open mobile app",
    title: "HireMe! in your pocket",
    description:
      "HireMe! Mobile is a dedicated app for iOS and Android, built as an installable Progressive Web App. It connects to your own HireMe! server and puts job capture, CVs and your mailbox on your phone.",
    installHint:
      "No app store needed: open the app in Safari or Chrome and add it to your Home Screen. On first launch, enter your server URL (for example https://hireme.anims.club or your own instance).",
    viewSource: "View mobile source on GitHub",
    highlights: {
      quickCapture: {
        term: "Quick Capture on the go",
        text: "Add a job from a link, screenshot, photo or PDF, or share it straight from LinkedIn or Indeed on Android.",
      },
      parity: {
        term: "The full workflow",
        text: "CV tracker, tailored CVs with PDF share, Space mailbox, profile editor and AI chat are all there.",
      },
      install: {
        term: "No app store",
        text: "Installable PWA with an offline app shell and English, German and Polish UI.",
      },
    },
  },
  source: {
    title: "Source code",
    description:
      "Managed by <orgLink>HireMeOrganisation</orgLink>. All three repositories are public on GitHub with setup guides, mail routing config and AI provider docs.",
    frontend: {
      text: "The web app you're looking at.",
      stack:
        "React 19 · TypeScript · Vite · Material UI 9 · Zustand · OpenAPI-TS",
    },
    backend: {
      text: "The API and background workers.",
      stack: ".NET 10 · PostgreSQL · Hangfire · Playwright · MailKit",
    },
    mobile: {
      text: "The dedicated iOS and Android app.",
      stack: "React 19 · TypeScript · Vite · Material UI 9 · vite-plugin-pwa",
    },
  },
  license: {
    title: "License",
    description:
      "HireMe! is free software. You can run, inspect and improve it. If you offer a modified version to others over a network, you must publish your changes under the same license.",
    name: "GNU Affero General Public License v3.0",
    summary:
      "The full license text is in the LICENSE file in all three repositories.",
    copyright: "Copyright © {{year}} HireMeOrganisation",
    read: "Read the license",
    viewFile: "View LICENSE",
  },
  footer: "© {{year}} HireMeOrganisation — Job hunting on your own terms.",
  backToTop: "Back to top ↑",
};

export default home;
