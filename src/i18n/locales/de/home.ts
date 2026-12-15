const home = {
  hero: {
    titleLine1: "Mit Feuer",
    titleAccent: "gegen Feuer.",
    subtitle:
      "Arbeitgeber filtern dich mit Software aus. HireMe! schreibt für jede Stelle einen Lebenslauf, behält den Überblick über deine Bewerbungen und sammelt die Antworten.",
    selfHosted: "Open Source – und du betreibst es auf deinem eigenen Server.",
    openDashboard: "Dashboard öffnen",
    getStarted: "Loslegen",
  },
  steps: {
    profile: {
      title: "Profil einmal einrichten",
      paragraph1:
        "Importiere einen vorhandenen Lebenslauf (PDF, TXT, Markdown, HTML oder ZIP) und bearbeite ihn im Chat mit der KI. Wenn eine Überarbeitung schlechter ist, mach sie rückgängig.",
      paragraph2:
        "Jede Person bekommt einen eigenen Space mit eigener Weiterleitungsadresse. Leite Arbeitgeber-E-Mails dorthin und sie werden mit der passenden Bewerbung verknüpft.",
      imageAlt: "Ein Kandidaten-Space mit KI-Profil-Editor und Postfach",
    },
    job: {
      title: "Stelle einfügen",
      paragraph1:
        "Gib einen Link, einen Screenshot aus der Zwischenablage oder eine Datei an. HireMe! liest die Anzeige und füllt die Bewerbung für dich aus.",
      paragraph2:
        "Status, Gehalt und Ansprechpartner bleiben zusammen – vom Entwurf über Bewerbung und Gespräche bis zum Angebot.",
      imageAlt: "Der Bewerbungs-Tracker und der Stellenanzeigen-Import",
    },
    cv: {
      title: "Einen passenden Lebenslauf für diesen Arbeitgeber erstellen",
      paragraph1:
        "Ein größeres Modell plant, was betont wird und wie die Seite aussehen soll. Ein schnelleres setzt es um. Beim Feintuning kannst du auch nur das schnelle verwenden.",
      paragraph2:
        "Du erhältst ein A4-PDF, das Bewerbermanagement-Systeme lesen können, basierend auf deiner echten Erfahrung. Jede Version wird aufbewahrt.",
      imageAlt: "Die zweistufige Lebenslauf-Pipeline",
    },
  },
  details: {
    title: "Selbst betreiben",
    ai: {
      term: "Freie Wahl bei der KI",
      text: "OpenAI-kompatible APIs (OpenAI, OpenRouter, Ollama, LiteLLM), OpenCode Go im OpenAI- und Anthropic-Format oder die lokale agy-CLI von Antigravity.",
    },
    agentic: {
      term: "Agentische Tools",
      text: "OpenCode-Go-Modelle können über mehrere Runden PDFs durchblättern, ZIPs durchsuchen, Stellenlinks abrufen und ihr eigenes JSON und CV-HTML prüfen.",
    },
    sharedSpaces: {
      term: "Geteilte Spaces",
      text: "Inhaber und Mods können einen Space teilen. Administration (alle Spaces, Benutzer, Hangfire und App-Einstellungen) ist nur für Ops.",
    },
    backgroundJobs: {
      term: "Hintergrundaufgaben",
      text: "Hangfire mit PostgreSQL führt die Lebenslauf-Erstellung und die Postfach-Synchronisierung aus. Ops können es im integrierten Dashboard einsehen.",
    },
    security: {
      term: "Sicherheit",
      text: "API-Schlüssel und Mail-Zugangsdaten verlassen nie das Backend. Argon2-Hashing, RSA-signierte Tokens, Benutzersperren und optionales Turnstile.",
    },
    browserSettings: {
      term: "Einstellungen im Browser",
      text: "Modelle entdecken und testen, wechseln, Upload-Limits festlegen und den Profil-Chat ein- oder ausschalten.",
    },
  },
  source: {
    title: "Quellcode",
    description:
      "Verwaltet von <orgLink>HireMeOrganisation</orgLink>. Beide Repositories sind öffentlich auf GitHub – mit Einrichtungsanleitungen, Mail-Routing-Konfiguration und KI-Provider-Dokumentation.",
    frontend: {
      text: "Die Web-App, die du gerade siehst.",
      stack:
        "React 19 · TypeScript · Vite · Material UI 9 · Zustand · OpenAPI-TS",
    },
    backend: {
      text: "Die API und die Hintergrund-Worker.",
      stack: ".NET 10 · PostgreSQL · Hangfire · Playwright · MailKit",
    },
  },
  license: {
    title: "Lizenz",
    description:
      "HireMe! ist freie Software. Du kannst sie betreiben, einsehen und verbessern. Wenn du eine veränderte Version anderen über ein Netzwerk anbietest, musst du deine Änderungen unter derselben Lizenz veröffentlichen.",
    name: "GNU Affero General Public License v3.0",
    summary:
      "Der vollständige Lizenztext steht in der Datei LICENSE in beiden Repositories.",
    copyright: "Copyright © {{year}} HireMeOrganisation",
    read: "Lizenz lesen",
    viewFile: "LICENSE ansehen",
  },
  footer:
    "© {{year}} HireMeOrganisation — Jobsuche zu deinen eigenen Bedingungen.",
  backToTop: "Nach oben ↑",
};

export default home;
