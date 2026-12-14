const cv = {
  tracker: {
    title: "CV-Tracker",
    titleWithSpace: "{{space}} — CV-Tracker",
    subtitle:
      "Behalte Arbeitgeber, Stellenanzeigen, Bewerbungsstatus und angepasste Lebensläufe im Blick.",
    importListing: "Stellenanzeige importieren",
    addApplication: "Bewerbung hinzufügen",
    allCount: "Alle ({{count}})",
    statusCount: "{{status}} ({{count}})",
    searchPlaceholder:
      "Nach Arbeitgeber, Stellenbezeichnung, Ort oder Notizen filtern…",
    columns: {
      employerRole: "Arbeitgeber & Rolle",
      status: "Status",
      applied: "Beworben",
      updated: "Aktualisiert",
      actions: "Aktionen",
    },
    empty: {
      none: "Noch keine Bewerbungen erfasst.",
      noMatch: "Keine Bewerbungen entsprechen den aktuellen Filtern.",
    },
    importFromSource: "Aus URL / Screenshot importieren",
    addFirstApplication: "Erste Bewerbung hinzufügen",
    tooltips: {
      openPosting: "Stellenanzeige öffnen",
      inspect: "Bewerbung öffnen",
      edit: "Bewerbung bearbeiten",
      delete: "Bewerbung löschen",
    },
    loadFailed: "Bewerbungen konnten nicht geladen werden.",
    aiFallback: "KI",
    scaffoldedNotice:
      "Stellenanzeige mit {{model}} vorausgefüllt. Prüfe die Felder unten, bevor du speicherst.",
    scaffoldedNoticeVia:
      "Stellenanzeige mit {{model}} über {{method}} vorausgefüllt. Prüfe die Felder unten, bevor du speicherst.",
    extractUrlFailed:
      "Die Details der Stellenanzeige konnten nicht aus dieser URL extrahiert werden. Verwende stattdessen „Aus Screenshot / URL importieren“.",
    updateFailed: "Bewerbung konnte nicht aktualisiert werden.",
    updated: "{{employer}} — {{jobTitle}} aktualisiert.",
    createFailed: "Bewerbung konnte nicht erstellt werden.",
    added: "{{employer}} — {{jobTitle}} hinzugefügt.",
    statusUpdateFailed: "Status konnte nicht aktualisiert werden.",
    deleteFailed: "Bewerbung konnte nicht gelöscht werden.",
    deleted: "Bewerbung gelöscht: {{employer}} — {{jobTitle}}.",
    employerFallback: "Arbeitgeber",
    details: {
      status: "Status",
      postingUrl: "Anzeigen-URL",
      location: "Ort",
      salaryRange: "Gehaltsspanne",
      contact: "Kontakt",
      applied: "Beworben",
      jobDescription: "Stellenbeschreibung",
      notes: "Arbeitgeber- & Anpassungsnotizen",
    },
    form: {
      editTitle: "Bewerbung bearbeiten",
      addTitle: "Neue CV-Bewerbung hinzufügen",
      importButton: "Aus Screenshot / URL importieren",
      employerName: "Arbeitgebername",
      employerNamePlaceholder: "z. B. Acme Corp",
      jobTitle: "Stellenbezeichnung",
      jobTitlePlaceholder: "z. B. Senior .NET Engineer",
      jobUrl: "URL der Stellenanzeige (optional)",
      fillTooltip: "Felder über diese URL abrufen und automatisch ausfüllen",
      filling: "Wird geladen…",
      fill: "Aus URL laden",
      status: "Status",
      location: "Ort / Arbeitsmodell (optional)",
      locationPlaceholder: "Remote / Hybrid — Warschau",
      salaryRange: "Gehaltsspanne (optional)",
      salaryRangePlaceholder: "z. B. 22k - 28k PLN B2B",
      contactPerson: "Ansprechpartner / Recruiter-Name (optional)",
      contactEmail: "Kontakt-E-Mail (optional)",
      jobDescription: "Stellenbeschreibung / Anforderungen",
      jobDescriptionPlaceholder:
        "Füge hier den Text der Stellenanzeige ein (wird vom Heavy-KI-Modell zum Anpassen deines Lebenslaufs verwendet)…",
      notes: "Arbeitgeber- & Anpassungsnotizen (optional)",
      notesPlaceholder:
        "Unternehmenskontext, Empfehlungen, bestimmte Projekte oder Fähigkeiten, die du für diesen Arbeitgeber hervorheben möchtest…",
      saveChanges: "Änderungen speichern",
    },
    deleteDialog: {
      title: "Bewerbung löschen",
      confirm:
        "Bewerbung <strong>{{employer}} — {{jobTitle}}</strong> löschen? Das kann nicht rückgängig gemacht werden.",
    },
  },
  generated: {
    title: "Angepasster Lebenslauf ({{count}})",
    refresh: "Lebenslauf-Versionen aktualisieren",
    mode: {
      twoTier: "Heavy → Workhorse",
      heavyOnly: "Nur Heavy",
      workhorseOnly: "Nur Workhorse",
    },
    includePhoto: "Bewerberfoto im Lebenslauf einbinden",
    instructions: "Zusätzliche Anweisungen für die Generierung (optional)",
    instructionsPlaceholder:
      "z. B. Streng auf 1 Seite halten, verteilte .NET-Systeme hervorheben, dezente marineblaue Akzente …",
    generate: {
      heavy: "Lebenslauf generieren (nur Heavy)",
      workhorse: "Lebenslauf generieren (nur Workhorse)",
      personalized: "Angepassten Lebenslauf generieren",
    },
    regenerate: {
      heavy: "Lebenslauf neu generieren (nur Heavy)",
      workhorse: "Lebenslauf neu generieren (nur Workhorse)",
      personalized: "Angepassten Lebenslauf neu generieren",
    },
    loading: "Lebenslauf-Versionen werden geladen…",
    empty: {
      heavy:
        "Noch keine angepassten Lebensläufe erstellt. „Nur Heavy“ erzeugt gestaltetes HTML + PDF direkt mit deinem Heavy-Modell über Hangfire.",
      workhorse:
        "Noch keine angepassten Lebensläufe erstellt. „Nur Workhorse“ überspringt das Heavy-Modell und erzeugt angepasstes HTML + PDF direkt über Hangfire.",
      twoTier:
        "Noch keine angepassten Lebensläufe erstellt. Klicke oben, um die Heavy → Workhorse-KI-Pipeline über Hangfire zu starten.",
    },
    status: {
      pending: "In Hangfire eingereiht",
      fetchingJob: "Stellen-URL wird abgerufen",
      planning: "Heavy-Modell plant",
      generating: "Workhorse erstellt Lebenslauf",
      renderingPdf: "A4-PDF wird erstellt",
      completed: "Abgeschlossen",
      failed: "Fehlgeschlagen",
    },
    tooltips: {
      preview: "Lebenslauf & Blueprint ansehen",
      download: "PDF herunterladen",
      delete: "Version löschen",
    },
    loadFailed: "Generierte Lebensläufe konnten nicht geladen werden.",
    enqueueFailed:
      "Auftrag zur Lebenslauf-Generierung konnte nicht eingereiht werden.",
    queued: {
      heavy:
        "CV v{{version}} in Hangfire eingereiht (nur Heavy – direkte Generierung).",
      workhorse:
        "CV v{{version}} in Hangfire eingereiht (nur Workhorse – schnelle direkte Generierung).",
      twoTier:
        "CV v{{version}} in Hangfire eingereiht. Das Heavy-Modell plant, danach generiert Workhorse.",
    },
    previewLoadFailed: "Lebenslauf-Vorschau konnte nicht geladen werden.",
    downloadFailed:
      "PDF für diese Lebenslauf-Version konnte nicht heruntergeladen werden.",
    deleteFailed: "Lebenslauf-Version konnte nicht gelöscht werden.",
    preview: {
      title: "{{employer}} — Angepasster Lebenslauf",
      titleWithVersion: "{{employer}} — Angepasster Lebenslauf v{{version}}",
      renderedTab: "Gerenderte Lebenslauf-Vorschau",
      blueprintTab: "Heavy-Modell-Blueprint (JSON)",
      loading: "Lebenslauf-Vorschau wird geladen…",
      iframeTitle: "Vorschau des angepassten Lebenslaufs",
      noBlueprint:
        "Kein separater Heavy-Blueprint gespeichert (im direkten Einzelmodell-Modus generiert).",
      print: "Drucken / PDF speichern",
    },
  },
  import: {
    title: "Stellenanzeige importieren / vorausfüllen",
    subtitle:
      "Bewerbungsdetails automatisch aus einer Stellen-URL, Screenshots oder eingefügtem Text ausfüllen",
    model: {
      title: "KI-Extraktionsmodell",
      hint: "Wähle ein bildfähiges Modell aus, wenn du Screenshots einer Stellenanzeige hochlädst.",
      heavy: "Heavy-Modell",
      workhorse: "Workhorse",
    },
    urlLabel: "URL der Stellenanzeige",
    urlHelper:
      "Unterstützt Standard-HTML- und JS-gerenderte Jobbörsen. Wenn eine Anzeige hinter einem Login liegt (z. B. LinkedIn), ziehe einen Screenshot hierher oder füge ihn unten ein.",
    upload: "Screenshots / Dateien hochladen",
    pasteHint: "Oder mit Strg+V / ⌘V einfügen",
    dropzone: {
      hint: "PNG-, JPG-, WEBP- und GIF-Screenshots ablegen (mehrere Teile möglich) oder PDF- / TXT- / ZIP-Dateien",
      hintWithLimit:
        "PNG-, JPG-, WEBP- und GIF-Screenshots ablegen (mehrere Teile möglich) oder PDF- / TXT- / ZIP-Dateien · bis zu {{max}} MB pro Datei",
    },
    rawText: "Zusätzlicher / eingefügter Anzeigentext (optional)",
    rawTextPlaceholder:
      "Optional den reinen Text der Stellenbeschreibung, eine Nachricht des Recruiters oder zusätzlichen Kontext einfügen…",
    extracting: "Extraktion mit dem {{model}}-Modell läuft…",
    extract: "Daten extrahieren & Formular ausfüllen ({{model}})",
    extractFailed:
      "Das {{model}}-Modell konnte die Stellenanzeige nicht extrahieren.",
    fileTooLarge:
      "Die Datei „{{name}}“ überschreitet das konfigurierte Limit von {{max}} MB.",
  },
};

export default cv;
