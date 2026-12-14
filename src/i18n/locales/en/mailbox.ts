const mailbox = {
  title: {
    withSpace: "{{name}} — Mailbox",
    default: "Space Mailbox",
  },
  subtitle:
    "Employer replies routed to this space via its forwarding alias or Contact Email.",
  imap: {
    on: "IMAP Polling On",
    disabled: "IMAP Disabled",
  },
  unread: "{{count}} unread",
  actions: {
    syncNow: "Sync Now",
    copyAlias: "Copy Alias",
  },
  forwarding: {
    lead: "Forward emails to",
    notConfigured: "(Email:Address not configured)",
    fallbackMatch: "(fallback match: {{email}}).",
    imapHint:
      "Set Email:ImapEnable = true in backend appsettings*.json to enable Hangfire polling.",
  },
  errors: {
    loadMailbox: "Failed to load mailbox.",
    loadEmail: "Failed to load email body.",
    updateRead: "Failed to update read status.",
    linkApplication: "Failed to link application.",
    deleteEmail: "Failed to delete email.",
    sync: "Failed to sync IMAP inbox.",
  },
  syncFinished: "Sync finished.",
  search: {
    placeholder: "Search sender, subject, or message body...",
    unread: "Unread",
  },
  list: {
    loading: "Loading messages...",
    empty: "No emails received for this space yet.",
    emptyUnread: "No unread messages.",
  },
  reader: {
    loading: "Loading message...",
    selectPrompt: "Select an email from the inbox to read it.",
    markUnread: "Mark as Unread",
    markRead: "Mark as Read",
    delete: "Delete Email",
    from: "From",
    to: "To",
    routedVia: "Routed via",
    linkedApplication: "Linked CV Application",
    noneUnlinked: "None (unlinked)",
    plainText: "Plain Text",
    emptyBody: "(Empty message body)",
    emailContentTitle: "Email Content",
  },
};

export default mailbox;
