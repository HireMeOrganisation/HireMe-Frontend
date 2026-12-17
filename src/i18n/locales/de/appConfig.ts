const appConfig = {
  title: "App-Konfiguration",
  subtitle:
    "Verwalte Anmeldeoptionen und KI-Modellanbieter. API-Schlüssel werden im Backend in <code>appsettings*.json</code> konfiguriert.",
  loading: "Konfiguration wird geladen…",
  tabs: {
    general: "Allgemein & Sicherheit",
    aiModels: "KI-Modelle",
  },
  general: {
    title: "Authentifizierung & Zugriff",
    titleAppVer: `App-Version`,
    enableLogin: "Benutzeranmeldung aktivieren",
    enableRegistration: "Registrierung neuer Benutzer aktivieren",
    enablePasswordReset: "E-Mails zum Zurücksetzen des Passworts aktivieren",
    enableTurnstile: "Cloudflare-Turnstile-Prüfung verlangen",
    enableInviteOnly: "Einladungscode bei der Registrierung verlangen",
    inviteOnlyCode: "Einladungscode",
    inviteOnlyCodeHelper:
      "Neue Benutzer müssen bei der Registrierung genau diesen Code eingeben. Teile ihn nur mit Personen, die du einladen möchtest.",
    inviteOnlyCodeMissing:
      "Lege einen Einladungscode fest, damit Registrierungen bei aktiver Einladungspflicht möglich sind.",
    aiUploads: "KI & Uploads",
    enableDirectAiChat: "Direkten KI-Profilchat aktivieren (Space-Daten)",
    maxFileSize: "Max. Dateigröße für Profilimport (MB)",
    maxFileSizeHelper:
      "Maximale Größe pro hochgeladener PDF-, TXT- oder ZIP-Datei beim KI-Import in den Space-Daten (0 = unbegrenzt).",
  },
  save: "Einstellungen speichern",
  feedback: {
    loadFailed: "Die Anwendungskonfiguration konnte nicht geladen werden.",
    saveFailed: "Einstellungen konnten nicht gespeichert werden.",
    saved: "Allgemeine Einstellungen & Sicherheit gespeichert.",
  },
  slots: {
    heavyTitle: "Heavy-Modell",
    heavyDescription:
      "Übernimmt komplexe Planung: Blueprints für CV-Anpassung, visuelle Stilrichtung und Profilstrukturierung.",
    workhorseTitle: "Workhorse-Modell",
    workhorseDescription:
      "Übernimmt die schnelle Ausführung: generiert angepasstes CV-HTML/CSS aus dem Blueprint des Heavy-Modells.",
  },
};

export default appConfig;
