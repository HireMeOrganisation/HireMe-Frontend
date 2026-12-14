const spaces = {
  mySpaces: {
    subtitle: "Spaces (Personenprofile), die du besitzt oder moderierst.",
  },
  allSpaces: {
    subtitle: "Op-Ansicht aller Spaces in der gesamten Anwendung.",
  },
  list: {
    loadError: "Spaces konnten nicht geladen werden.",
    deleteError: "Space konnte nicht gelöscht werden.",
    deleted: "Space „{{name}}“ gelöscht.",
    createSpace: "Space erstellen",
    searchPlaceholder:
      "Nach Space-Name, Person, Kontakt-E-Mail oder Inhaber suchen…",
    columns: {
      spaceProfile: "Space / Profil",
      contactEmail: "Kontakt-E-Mail",
      access: "Zugriff",
      updated: "Aktualisiert",
      actions: "Aktionen",
    },
    roles: {
      opAccess: "Op-Zugriff",
      member: "Mitglied",
    },
    empty: {
      mine: "Du hast noch keine Spaces.",
      search: "Keine passenden Spaces gefunden.",
    },
    modsCount: "Mods: {{count}}",
    tooltips: {
      profileData: "Profildaten",
      spaceAccess: "Space-Zugriff",
      deleteSpace: "Space löschen",
    },
    deleteDialog: {
      title: "Space löschen — {{name}}",
      body: "Möchtest du <strong>{{name}}</strong> wirklich dauerhaft löschen? Alle Profildaten, verfolgten Bewerbungen, generierten Lebensläufe und Postfachnachrichten in diesem Space werden entfernt.",
      confirm: "Space löschen",
    },
  },
  create: {
    subtitle:
      "Ein Space ist ein Personen- bzw. Kandidatenprofil mit eigenen CV-Daten, einem Bewerbungs-Tracker, einer Postfach-Weiterleitungsadresse und Mods.",
    validation: {
      nameMin: "Der Space-Name muss mindestens 2 Zeichen lang sein.",
      fullNameMin:
        "Der vollständige Name der Person muss mindestens 2 Zeichen lang sein.",
    },
    error: "Space konnte nicht erstellt werden.",
    fields: {
      name: {
        label: "Space-Name",
        placeholder: "z. B. Alex — Backend-Entwickler",
        helper:
          "Kurzes Label, das in der Seitenleiste und der Space-Liste angezeigt wird.",
      },
      fullName: {
        label: "Vollständiger Name der Person",
        placeholder: "z. B. Alex Kowalski",
        helper: "Der Name, der auf generierten Lebensläufen erscheint.",
      },
      headline: {
        label: "Berufsbezeichnung / Zielrolle (optional)",
        placeholder: "z. B. Senior .NET & React Full-Stack-Entwickler",
      },
      contactEmail: {
        label: "Kontakt- / Weiterleitungs-E-Mail (optional)",
        helper:
          "Wird auf Lebensläufen angezeigt und zum Zuordnen weitergeleiteter Arbeitgeber-E-Mails verwendet (unabhängig von deiner Login-E-Mail).",
      },
      description: {
        label: "Beschreibung (optional)",
        placeholder: "Optionale Notizen zu diesem Profil oder Zielmarkt.",
      },
      aiStyleGuidance: {
        label: "Erste KI-Vorgaben für den CV-Stil (optional)",
        placeholder:
          "z. B. Klar strukturiertes, modernes Ein-Seiten-Layout, schieferblaue Akzente, prägnante, kennzahlenbasierte Aufzählungspunkte.",
        helper:
          "Im nächsten Schritt kannst du Arbeitsverlauf, Fähigkeiten, Ausbildung und Styling vollständig ergänzen.",
      },
    },
    submit: "Space erstellen & Profil ausfüllen",
  },
};

export default spaces;
