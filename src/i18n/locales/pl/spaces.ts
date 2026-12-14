const spaces = {
  mySpaces: {
    subtitle:
      "Przestrzenie (profile osób), których jesteś właścicielem lub które moderujesz.",
  },
  allSpaces: {
    subtitle: "Widok operatora wszystkich przestrzeni w całej aplikacji.",
  },
  list: {
    loadError: "Nie udało się załadować przestrzeni.",
    deleteError: "Nie udało się usunąć przestrzeni.",
    deleted: "Usunięto przestrzeń „{{name}}”.",
    createSpace: "Utwórz przestrzeń",
    searchPlaceholder:
      "Szukaj po nazwie przestrzeni, imieniu i nazwisku, e-mailu kontaktowym lub właścicielu…",
    columns: {
      spaceProfile: "Przestrzeń / profil",
      contactEmail: "E-mail kontaktowy",
      access: "Dostęp",
      updated: "Zaktualizowano",
      actions: "Akcje",
    },
    roles: {
      opAccess: "Dostęp Op",
      member: "Członek",
    },
    empty: {
      mine: "Nie masz jeszcze żadnych przestrzeni.",
      search: "Nie znaleziono przestrzeni pasujących do zapytania.",
    },
    modsCount: "Moderatorzy: {{count}}",
    tooltips: {
      profileData: "Dane profilu",
      spaceAccess: "Dostęp do przestrzeni",
      deleteSpace: "Usuń przestrzeń",
    },
    deleteDialog: {
      title: "Usuń przestrzeń — {{name}}",
      body: "Czy na pewno chcesz trwale usunąć <strong>{{name}}</strong>? Wszystkie dane profilu, śledzone aplikacje, wygenerowane CV i wiadomości w skrzynce tej przestrzeni zostaną usunięte.",
      confirm: "Usuń przestrzeń",
    },
  },
  create: {
    subtitle:
      "Przestrzeń to profil osoby / kandydata z własnymi danymi CV, trackerem aplikacji, aliasem przekierowania skrzynki i moderatorami.",
    validation: {
      nameMin: "Nazwa przestrzeni musi mieć co najmniej 2 znaki.",
      fullNameMin: "Imię i nazwisko osoby muszą mieć co najmniej 2 znaki.",
    },
    error: "Nie udało się utworzyć przestrzeni.",
    fields: {
      name: {
        label: "Nazwa przestrzeni",
        placeholder: "np. Alex — inżynier backendu",
        helper:
          "Krótka etykieta wyświetlana na pasku bocznym i liście przestrzeni.",
      },
      fullName: {
        label: "Imię i nazwisko osoby",
        placeholder: "np. Alex Kowalski",
        helper: "Imię i nazwisko, które pojawi się w wygenerowanych CV.",
      },
      headline: {
        label: "Nagłówek / docelowa rola (opcjonalnie)",
        placeholder: "np. Senior .NET & React Full-Stack Developer",
      },
      contactEmail: {
        label: "E-mail kontaktowy / do przekierowań (opcjonalnie)",
        helper:
          "Wyświetlany w CV i używany do dopasowywania przekierowanych e-maili od pracodawców (oddzielny od e-maila do logowania).",
      },
      description: {
        label: "Opis (opcjonalnie)",
        placeholder: "Opcjonalne notatki o tym profilu lub rynku docelowym.",
      },
      aiStyleGuidance: {
        label: "Wstępne wskazówki AI dotyczące stylu CV (opcjonalnie)",
        placeholder:
          "np. Przejrzysty, nowoczesny układ na jednej stronie, stalowoniebieskie akcenty, zwięzłe punkty oparte na danych.",
        helper:
          "Pełne doświadczenie, umiejętności, edukację i styl możesz uzupełnić na następnym ekranie.",
      },
    },
    submit: "Utwórz przestrzeń i wypełnij profil",
  },
};

export default spaces;
