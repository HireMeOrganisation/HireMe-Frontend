const mailbox = {
  title: {
    withSpace: "{{name}} — Postfach",
    default: "Space-Postfach",
  },
  subtitle:
    "Arbeitgeber-Antworten, die über die Weiterleitungsadresse oder die Kontakt-E-Mail in diesem Space eingehen.",
  imap: {
    on: "IMAP-Abruf aktiv",
    disabled: "IMAP deaktiviert",
  },
  unread: "{{count}} ungelesen",
  actions: {
    syncNow: "Jetzt synchronisieren",
    copyAlias: "Alias kopieren",
  },
  forwarding: {
    lead: "Leite E-Mails weiter an",
    notConfigured: "(Email:Address nicht konfiguriert)",
    fallbackMatch: "(Fallback-Abgleich: {{email}}).",
    imapHint:
      "Setze Email:ImapEnable = true in der Backend-appsettings*.json, um den Hangfire-Abruf zu aktivieren.",
  },
  errors: {
    loadMailbox: "Postfach konnte nicht geladen werden.",
    loadEmail: "E-Mail-Inhalt konnte nicht geladen werden.",
    updateRead: "Lesestatus konnte nicht aktualisiert werden.",
    linkApplication: "Bewerbung konnte nicht verknüpft werden.",
    deleteEmail: "E-Mail konnte nicht gelöscht werden.",
    sync: "IMAP-Postfach konnte nicht synchronisiert werden.",
  },
  syncFinished: "Synchronisierung abgeschlossen.",
  search: {
    placeholder: "Absender, Betreff oder Nachrichtentext durchsuchen…",
    unread: "Ungelesen",
  },
  list: {
    loading: "Nachrichten werden geladen…",
    empty: "Für diesen Space wurden noch keine E-Mails empfangen.",
    emptyUnread: "Keine ungelesenen Nachrichten.",
  },
  reader: {
    loading: "Nachricht wird geladen…",
    selectPrompt: "Wähle eine E-Mail aus dem Postfach aus, um sie zu lesen.",
    markUnread: "Als ungelesen markieren",
    markRead: "Als gelesen markieren",
    delete: "E-Mail löschen",
    from: "Von",
    to: "An",
    routedVia: "Weitergeleitet über",
    linkedApplication: "Verknüpfte CV-Bewerbung",
    noneUnlinked: "Keine (nicht verknüpft)",
    plainText: "Nur Text",
    emptyBody: "(Leerer Nachrichtentext)",
    emailContentTitle: "E-Mail-Inhalt",
  },
};

export default mailbox;
