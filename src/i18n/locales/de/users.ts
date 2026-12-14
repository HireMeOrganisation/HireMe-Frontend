const users = {
  title: "Benutzerverwaltung",
  subtitle:
    "Verwalte Konten, passe Operator-Rechte an, setze Passwörter zurück, deaktiviere oder sperre Benutzer.",
  searchPlaceholder: "Nach Benutzername oder E-Mail suchen…",
  empty: "Keine Benutzer gefunden.",
  self: "Du",
  banReason: "Grund: {{reason}}",
  bannedTooltip: "Benutzer ist gesperrt",
  table: {
    user: "Benutzer",
    status: "Status",
    joined: "Registriert",
    active: "Aktiv",
    op: "Op",
    actions: "Aktionen",
  },
  status: {
    banned: "Gesperrt",
    active: "Aktiv",
    disabled: "Deaktiviert",
  },
  fields: {
    username: "Benutzername",
    email: "E-Mail",
    password: "Passwort",
    passwordHelper: "Mindestens 8 Zeichen",
    active: "Aktiv",
    operator: "Operator (Op)",
  },
  actions: {
    create: "Benutzer anlegen",
    changePassword: "Passwort ändern",
    unban: "Benutzer entsperren",
    ban: "Benutzer sperren",
    forceSignOut: "Abmeldung erzwingen (Tokens widerrufen)",
    deleteUser: "Benutzer löschen",
  },
  createDialog: {
    title: "Neuen Benutzer anlegen",
  },
  passwordDialog: {
    title: "Passwort ändern — {{name}}",
    description:
      "Ein neues Passwort macht sofort alle aktiven Sitzungen dieses Benutzers ungültig.",
    newPassword: "Neues Passwort",
    submit: "Passwort aktualisieren",
  },
  banDialog: {
    title: "Benutzer sperren — {{name}}",
    description:
      "Gesperrte Benutzer werden sofort abgemeldet und können sich erst nach dem Entsperren wieder anmelden.",
    reason: "Sperrgrund (optional)",
    submit: "Benutzer sperren",
  },
  deleteDialog: {
    title: "Benutzer löschen — {{name}}",
    message:
      "Möchtest du <strong>{{name}}</strong> ({{email}}) wirklich endgültig löschen? Diese Aktion kann nicht rückgängig gemacht werden.",
    submit: "Endgültig löschen",
  },
  feedback: {
    loadFailed: "Benutzer konnten nicht geladen werden.",
    toggleActiveFailed: "Der Aktiv-Status konnte nicht aktualisiert werden.",
    activeEnabled: "{{name}} ist jetzt aktiviert.",
    activeDisabled: "{{name}} ist jetzt deaktiviert.",
    toggleOpFailed: "Der Operator-Status konnte nicht umgeschaltet werden.",
    opGranted: "Op-Rechte für {{name}} gewährt.",
    opRevoked: "Op-Rechte für {{name}} entzogen.",
    unbanFailed: "Benutzer konnte nicht entsperrt werden.",
    unbanned: "{{name}} wurde entsperrt.",
    banFailed: "Benutzer konnte nicht gesperrt werden.",
    banned: "{{name}} wurde gesperrt und abgemeldet.",
    changePasswordFailed: "Passwort konnte nicht geändert werden.",
    passwordUpdated:
      "Passwort für {{name}} aktualisiert. Bestehende Sitzungen wurden ungültig.",
    invalidateSessionsFailed:
      "Benutzersitzungen konnten nicht beendet werden.",
    sessionsInvalidated:
      "Alle aktiven Sitzungen für {{name}} wurden beendet.",
    deleteFailed: "Benutzer konnte nicht gelöscht werden.",
    deleted: "Benutzer {{name}} wurde endgültig gelöscht.",
    createFailed: "Benutzer konnte nicht angelegt werden.",
    created: "Benutzer {{name}} wurde angelegt.",
  },
};

export default users;
