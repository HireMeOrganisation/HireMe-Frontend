const mailbox = {
  title: {
    withSpace: "{{name}} — skrzynka",
    default: "Skrzynka przestrzeni",
  },
  subtitle:
    "Odpowiedzi pracodawców kierowane do tej przestrzeni przez alias przekierowania lub e-mail kontaktowy.",
  imap: {
    on: "Odpytywanie IMAP włączone",
    disabled: "IMAP wyłączony",
  },
  unread: "Nieprzeczytane: {{count}}",
  actions: {
    syncNow: "Synchronizuj teraz",
    copyAlias: "Kopiuj alias",
  },
  forwarding: {
    lead: "Przekierowuj e-maile na adres",
    notConfigured: "(Email:Address nieskonfigurowany)",
    fallbackMatch: "(dopasowanie zapasowe: {{email}}).",
    imapHint:
      "Ustaw Email:ImapEnable = true w backendowym pliku appsettings*.json, aby włączyć odpytywanie Hangfire.",
  },
  errors: {
    loadMailbox: "Nie udało się załadować skrzynki.",
    loadEmail: "Nie udało się załadować treści e-maila.",
    updateRead: "Nie udało się zaktualizować statusu przeczytania.",
    linkApplication: "Nie udało się powiązać aplikacji.",
    deleteEmail: "Nie udało się usunąć e-maila.",
    sync: "Nie udało się zsynchronizować skrzynki IMAP.",
  },
  syncFinished: "Synchronizacja zakończona.",
  search: {
    placeholder: "Szukaj nadawcy, tematu lub treści wiadomości…",
    unread: "Nieprzeczytane",
  },
  list: {
    loading: "Ładowanie wiadomości…",
    empty: "Ta przestrzeń nie otrzymała jeszcze żadnych e-maili.",
    emptyUnread: "Brak nieprzeczytanych wiadomości.",
  },
  reader: {
    loading: "Ładowanie wiadomości…",
    selectPrompt: "Wybierz e-mail ze skrzynki, aby go przeczytać.",
    markUnread: "Oznacz jako nieprzeczytany",
    markRead: "Oznacz jako przeczytany",
    delete: "Usuń e-mail",
    from: "Od",
    to: "Do",
    routedVia: "Przekierowano przez",
    linkedApplication: "Powiązana aplikacja CV",
    noneUnlinked: "Brak (niepowiązane)",
    plainText: "Zwykły tekst",
    emptyBody: "(Pusta treść wiadomości)",
    emailContentTitle: "Treść e-maila",
  },
};

export default mailbox;
