const profile = {
  loading: "Space-Profil wird geladen…",
  header: {
    title: "{{name}} — Profildaten",
    subtitle:
      "Zentrales Kandidatenprofil, das die KI-Modelle Heavy und Workhorse beim Anpassen von Lebensläufen verwenden.",
  },
  actions: {
    aiChatEditor: "KI-Chat-Editor",
    aiImport: "KI-Import",
    saveProfileData: "Profildaten speichern",
  },
  tabs: {
    basics: "Basis & Postfach",
    experience: "Erfahrung ({{count}})",
    education: "Ausbildung & Zertifikate ({{count}})",
    skills: "Fähigkeiten & Projekte ({{count}})",
    aiStyle: "KI-Stil & Notizen",
  },
  basics: {
    identity: {
      title: "Space- & Postfach-Identität",
      spaceName: "Space-Name",
      fullName: "Vollständiger Name der Person",
      description: "Beschreibung",
      contactEmail: "Kontakt-E-Mail (Lebenslauf & Weiterleitungs-Fallback)",
      contactEmailHelper:
        "Trage diese E-Mail in deine Lebensläufe ein. Leite eingehende Antworten an den Alias unten weiter.",
      forwardingAddress: "Dedizierte Postfach-Weiterleitungsadresse",
      forwardingFallback:
        "Email:Address in der Backend-appsettings.json konfigurieren",
      copyForwarding: "Weiterleitungsadresse kopieren",
      forwardingHelper:
        "Richte bei deinem E-Mail-Anbieter eine Weiterleitung an diese Adresse ein, damit Antworten von Arbeitgebern direkt im Postfach dieses Spaces landen.",
    },
    contact: {
      title: "Kontakt & Zusammenfassung des Kandidaten",
      photoTitle: "Bewerbungsfoto (optional)",
      photoHint:
        "Wird beim Aktivieren automatisch in generierte Lebensläufe eingebettet (PNG, JPG oder WEBP).",
      changePhoto: "Foto ändern",
      uploadPhoto: "Foto hochladen",
      headline: "Berufsbezeichnung",
      headlinePlaceholder: "Senior Softwareentwickler",
      phoneLabel: "Telefonnummer hinzufügen",
      phonePlaceholder: "z. B. +48 500 123 456",
      location: "Standort",
      locationPlaceholder: "Warschau, Polen (Remote)",
      website: "Website / Portfolio",
      linkedIn: "LinkedIn-URL",
      gitHub: "GitHub-URL",
      summary: "Berufliche Zusammenfassung",
      summaryPlaceholder:
        "Kurzer Überblick über Werdegang, Stärken und Schwerpunkte…",
    },
  },
  experience: {
    title: "Berufserfahrung",
    add: "Position hinzufügen",
    empty:
      "Noch keine Berufserfahrung hinzugefügt. Klicke auf „{{add}}“, um deinen Werdegang aufzubauen.",
    itemTitle: "{{role}} @ {{company}}",
    positionItem: "Position #{{index}}",
    roleFallback: "Rolle",
    companyFallback: "Unternehmen",
    fields: {
      company: "Unternehmen",
      role: "Position / Rolle",
      location: "Standort",
      startDate: "Startdatum",
      endDate: "Enddatum",
      startPlaceholder: "z. B. 2023-01",
      endPlaceholder: "z. B. 2025-06",
      present: "Aktuell",
      currentRole: "Aktuelle Rolle",
      overview: "Rollenübersicht",
      highlights: "Wichtigste Erfolge / Stichpunkte (einer pro Zeile)",
      highlightsPlaceholder:
        "API-p99-Latenz durch Redis-Caching um 45 % reduziert…",
    },
  },
  education: {
    title: "Ausbildung",
    add: "Ausbildung hinzufügen",
    item: "Ausbildung #{{index}}",
    fields: {
      institution: "Institution",
      degree: "Abschluss",
      degreePlaceholder: "B.Sc. / M.Sc.",
      fieldOfStudy: "Studienfach",
      startDate: "Startdatum",
      endDate: "Enddatum",
      details: "Details / Auszeichnungen",
    },
  },
  certifications: {
    title: "Zertifikate",
    add: "Zertifikat hinzufügen",
    fields: {
      name: "Name des Zertifikats",
      issuer: "Aussteller",
      date: "Datum",
    },
  },
  skills: {
    title: "Fähigkeiten",
    placeholder:
      "Fähigkeiten durch Kommas getrennt hinzufügen (z. B. C#, .NET 10, PostgreSQL, React)…",
  },
  projects: {
    title: "Projekte",
    add: "Projekt hinzufügen",
    item: "Projekt #{{index}}",
    fields: {
      name: "Projektname",
      url: "URL",
      technologies: "Technologien",
      description: "Beschreibung",
    },
  },
  languages: {
    title: "Sprachen",
    add: "Sprache hinzufügen",
    proficiency: "Niveau",
    proficiencyPlaceholder: "z. B. Muttersprache, C1 fließend, B2",
  },
  aiStyle: {
    title: "KI-Stil & Anpassungsrichtlinien für den Lebenslauf",
    description:
      "Diese Anweisungen werden an das Heavy-Modell übergeben, damit generierte Lebensläufe konsistent zu deinem gewünschten Look, Ton und Aufbau passen.",
    guidance: "Stil & Layout des Lebenslaufs",
    guidancePlaceholder:
      "z. B. Klares, einseitiges, zweispaltiges Layout mit schieferblauen Akzenten, Inter/Roboto-Typografie, messbaren Erfolgen in Stichpunkten und einer knappen Tech-Stack-Übersicht.",
    notes: "Weitere Notizen / Rohkontext",
    notesPlaceholder:
      "Zusätzlicher Kontext, den die KI kennen sollte (Open-Source-Beiträge, Vorträge, Umzugs-/Arbeitserlaubnis-Infos, Erfolge, die nirgends sonst passen)…",
  },
  aiImport: {
    title: "KI-Profilimport & Stil-Assistenz",
    description:
      "Lade eine oder mehrere <strong>PDF</strong>-, <strong>TXT/MD</strong>- oder <strong>ZIP</strong>-Dateien hoch (z. B. vorhandene Lebensläufe oder einen LinkedIn-Export) und/oder füge unten Notizen zu deiner Karriere ein. Wähle, ob das Einlesen mit deinem <strong>Heavy</strong>- oder <strong>Workhorse</strong>-Modell erfolgen soll.",
    modelLabel: "Zu verwendendes Modell:",
    heavyModel: "Heavy-Modell (höhere Genauigkeit)",
    workhorseModel: "Workhorse-Modell (schneller)",
    dropzone: "PDF-, TXT-, MD- oder ZIP-Dateien hierher ziehen",
    chooseFiles: "Dateien auswählen",
    maxSize: "Bis zu {{max}} MB pro Datei",
    noLimit: "Kein Größenlimit pro Datei",
    zipHint:
      "PDF- und Textdateien in ZIP-Archiven werden automatisch extrahiert",
    rawText:
      "Zusätzlicher / eingefügter Lebenslauftext (optional beim Hochladen von Dateien)",
    rawTextPlaceholder:
      "Optional rohen Lebenslauftext oder zusätzliche Notizen hier einfügen…",
    styleNotes: "Optionale Stilpräferenzen",
    styleNotesPlaceholder:
      "z. B. minimalistisches einseitiges Layout, starker Fokus auf Backend-Systeme…",
    analyzing: "Analyse mit dem {{model}}-Modell…",
    parseAndFill: "Einlesen & ausfüllen ({{model}})",
    fileMeta: "{{name}} ({{size}})",
  },
  feedback: {
    loadError: "Space-Daten konnten nicht geladen werden.",
    spaceNotFound: "Space nicht gefunden.",
    photoTooLarge:
      "Das Foto überschreitet das konfigurierte Limit von {{max}} MB.",
    photoUploaded: "Bewerbungsfoto hochgeladen.",
    photoUploadFailed: "Bewerbungsfoto konnte nicht hochgeladen werden.",
    photoRemoveFailed: "Bewerbungsfoto konnte nicht entfernt werden.",
    photoRemoved: "Bewerbungsfoto entfernt.",
    saveError: "Space-Daten konnten nicht gespeichert werden.",
    saved: "Space-Profildaten gespeichert.",
    fileTooLarge:
      "Die Datei „{{name}}“ überschreitet das konfigurierte Limit von {{max}} MB.",
    parseError:
      "Das {{model}}-Modell konnte die hochgeladenen Dateien/den Text nicht verarbeiten.",
    aiSuccessWithFiles_one:
      "Profil aus {{count}} hochgeladenen Datei mit dem {{model}}-Modell ausgefüllt. Prüfe die Tabs und klicke auf „{{save}}“, um es zu speichern.",
    aiSuccessWithFiles_other:
      "Profil aus {{count}} hochgeladenen Dateien mit dem {{model}}-Modell ausgefüllt. Prüfe die Tabs und klicke auf „{{save}}“, um es zu speichern.",
    aiSuccess:
      "Profil mit dem {{model}}-Modell ausgefüllt. Prüfe die Tabs und klicke auf „{{save}}“, um es zu speichern.",
  },
  fileSize: {
    bytes: "{{value}} B",
  },
  aiChat: {
    title: "KI-Profil-Editor",
    subtitle:
      "Chatte, um die Live-Daten dieses Spaces zu prüfen oder zu bearbeiten",
    clearChat: "Chat leeren",
    compactWidth: "Kompakte Breite",
    expandWidth: "Breite erweitern",
    heavyModel: "Heavy-Modell",
    workhorse: "Workhorse",
    undoLastEdit: "Letzte Änderung rückgängig machen",
    saveProfile: "Profil speichern",
    intro:
      "Sag dem <strong>{{model}}</strong>-Modell, was du an deinem Profil ergänzen, ändern oder umschreiben möchtest. Änderungen landen direkt im Formular, sodass du sie jederzeit prüfen, rückgängig machen oder speichern kannst.",
    suggestedPrompts: "Vorgeschlagene Prompts",
    quickPrompts: {
      tightenSummary:
        "Straffe meine Zusammenfassung und mach meine Arbeitserfolge wirkungsvoller",
      reviewProfile:
        "Prüfe mein Profil und sag mir, was fehlt oder schwach ist",
      dedupeSkills: "Bereinige meine Fähigkeitenliste und entferne Duplikate",
      draftStyleGuidance:
        "Entwirf starke KI-Stilrichtlinien für den Lebenslauf basierend auf meinem Hintergrund",
    },
    you: "Du",
    assistant: "Assistent",
    profileUpdated: "Profil aktualisiert",
    copyReply: "Antwort kopieren",
    changesApplied: "Im Formular übernommene Änderungen",
    analyzing: "{{model}}-Modell analysiert dein Profil…",
    inputPlaceholder:
      "Sag dem {{model}}-Modell, was es in deinem Profil prüfen oder bearbeiten soll…",
    composerHint: "Enter zum Senden · Umschalt+Enter für eine neue Zeile",
    defaultReply: "Erledigt.",
    reverted: "Die letzte KI-Änderung wurde rückgängig gemacht.",
    requestFailed: "Keine Antwort vom {{model}}-Modell erhalten.",
  },
};

export default profile;
