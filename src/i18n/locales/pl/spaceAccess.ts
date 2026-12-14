const spaceAccess = {
  title: "{{name}} — dostęp do przestrzeni",
  subtitle:
    "Zarządzaj tym, kto ma dostęp do tej przestrzeni. Moderatorzy mogą zarządzać danymi profilu, aplikacjami CV i wiadomościami w skrzynce, a tylko właściciel (lub Op) może przyznawać lub odbierać dostęp moderatora.",
  loading: "Ładowanie listy dostępu…",
  loadError: "Nie udało się załadować ustawień dostępu do przestrzeni.",
  unavailable: "Dane dostępu są niedostępne.",
  grantError: "Nie udało się przyznać dostępu.",
  grantSuccess: "Przyznano dostęp moderatora.",
  revokeError: "Nie udało się odebrać dostępu.",
  revokeSuccess: "Odebrano dostęp moderatora użytkownikowi {{username}}.",
  userFallback: "użytkownik",
  moderatorNotice:
    "Masz dostęp moderatora do tej przestrzeni. Tylko właściciel przestrzeni może dodawać lub usuwać moderatorów.",
  ownerSection: "Właściciel przestrzeni",
  grantTitle: "Przyznaj dostęp moderatora",
  grantLabel: "Nazwa użytkownika lub e-mail",
  grantPlaceholder:
    "Wpisz nazwę lub e-mail istniejącego konta…",
  addMod: "Dodaj moderatora",
  revokeTooltip: "Odbierz dostęp moderatora",
  columns: {
    moderator: "Moderator",
    role: "Rola",
    added: "Dodano",
    actions: "Akcje",
  },
  empty: "Do tej przestrzeni nie dodano jeszcze żadnych moderatorów.",
};

export default spaceAccess;
