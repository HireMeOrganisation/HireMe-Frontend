const users = {
  title: "Zarządzanie użytkownikami",
  subtitle:
    "Zarządzaj kontami, przełączaj uprawnienia operatora, resetuj hasła, wyłączaj lub blokuj użytkowników.",
  searchPlaceholder: "Szukaj po nazwie użytkownika lub e-mailu…",
  empty: "Nie znaleziono użytkowników.",
  self: "Ty",
  banReason: "Powód: {{reason}}",
  bannedTooltip: "Użytkownik jest zablokowany",
  table: {
    user: "Użytkownik",
    status: "Status",
    joined: "Utworzono",
    active: "Aktywny",
    op: "Op",
    actions: "Akcje",
  },
  status: {
    banned: "Zablokowany",
    active: "Aktywny",
    disabled: "Wyłączony",
  },
  fields: {
    username: "Nazwa użytkownika",
    email: "E-mail",
    password: "Hasło",
    passwordHelper: "Minimum 8 znaków",
    active: "Aktywny",
    operator: "Operator (Op)",
  },
  actions: {
    create: "Utwórz użytkownika",
    changePassword: "Zmień hasło",
    unban: "Odblokuj użytkownika",
    ban: "Zablokuj użytkownika",
    forceSignOut: "Wymuś wylogowanie (unieważnij tokeny)",
    deleteUser: "Usuń użytkownika",
  },
  createDialog: {
    title: "Utwórz nowego użytkownika",
  },
  passwordDialog: {
    title: "Zmień hasło — {{name}}",
    description:
      "Ustawienie nowego hasła natychmiast unieważni wszystkie aktywne sesje tego użytkownika.",
    newPassword: "Nowe hasło",
    submit: "Zaktualizuj hasło",
  },
  banDialog: {
    title: "Zablokuj użytkownika — {{name}}",
    description:
      "Zablokowani użytkownicy są natychmiast wylogowywani i nie mogą się zalogować do momentu odblokowania.",
    reason: "Powód blokady (opcjonalnie)",
    submit: "Zablokuj użytkownika",
  },
  deleteDialog: {
    title: "Usuń użytkownika — {{name}}",
    message:
      "Czy na pewno chcesz trwale usunąć <strong>{{name}}</strong> ({{email}})? Tej operacji nie można cofnąć.",
    submit: "Usuń trwale",
  },
  feedback: {
    loadFailed: "Nie udało się załadować użytkowników.",
    toggleActiveFailed: "Nie udało się zaktualizować statusu aktywności.",
    activeEnabled: "Konto {{name}} jest teraz aktywne.",
    activeDisabled: "Konto {{name}} jest teraz wyłączone.",
    toggleOpFailed: "Nie udało się przełączyć statusu operatora.",
    opGranted: "Nadano uprawnienia Op użytkownikowi {{name}}.",
    opRevoked: "Odebrano uprawnienia Op użytkownikowi {{name}}.",
    unbanFailed: "Nie udało się odblokować użytkownika.",
    unbanned: "Odblokowano użytkownika {{name}}.",
    banFailed: "Nie udało się zablokować użytkownika.",
    banned: "Zablokowano i wylogowano użytkownika {{name}}.",
    changePasswordFailed: "Nie udało się zmienić hasła.",
    passwordUpdated:
      "Zaktualizowano hasło dla {{name}}. Istniejące sesje zostały unieważnione.",
    invalidateSessionsFailed: "Nie udało się unieważnić sesji użytkownika.",
    sessionsInvalidated:
      "Unieważniono wszystkie aktywne sesje użytkownika {{name}}.",
    deleteFailed: "Nie udało się usunąć użytkownika.",
    deleted: "Użytkownik {{name}} został trwale usunięty.",
    createFailed: "Nie udało się utworzyć użytkownika.",
    created: "Utworzono użytkownika {{name}}.",
  },
};

export default users;
