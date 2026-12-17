const appConfig = {
  title: "Konfiguracja aplikacji",
  subtitle:
    "Zarządzaj ustawieniami logowania i dostawcami modeli AI. Klucze API konfiguruje się w backendzie w pliku <code>appsettings*.json</code>.",
  loading: "Ładowanie konfiguracji…",
  tabs: {
    general: "Ogólne i bezpieczeństwo",
    aiModels: "Modele AI",
  },
  general: {
    title: "Uwierzytelnianie i dostęp",
    titleAppVer: `Wersja aplikacji`,
    enableLogin: "Włącz logowanie użytkowników",
    enableRegistration: "Włącz rejestrację nowych użytkowników",
    enablePasswordReset: "Włącz e-maile do resetu hasła",
    enableTurnstile: "Wymagaj weryfikacji Cloudflare Turnstile",
    enableInviteOnly: "Wymagaj kodu zaproszenia przy rejestracji",
    inviteOnlyCode: "Kod zaproszenia",
    inviteOnlyCodeHelper:
      "Nowi użytkownicy muszą podać ten kod przy rejestracji. Udostępniaj go tylko osobom, które chcesz zaprosić.",
    inviteOnlyCodeMissing:
      "Ustaw kod zaproszenia, aby nowi użytkownicy mogli się zarejestrować.",
    aiUploads: "AI i przesyłanie plików",
    enableDirectAiChat:
      "Włącz bezpośredni czat AI z profilem (Dane przestrzeni)",
    maxFileSize: "Maks. rozmiar importowanego pliku profilu (MB)",
    maxFileSizeHelper:
      "Maksymalny rozmiar przesyłanego pliku PDF, TXT lub ZIP w imporcie AI danych przestrzeni (0 = bez limitu).",
  },
  save: "Zapisz ustawienia",
  feedback: {
    loadFailed: "Nie udało się załadować konfiguracji aplikacji.",
    saveFailed: "Nie udało się zapisać ustawień.",
    saved: "Zapisano ustawienia ogólne i bezpieczeństwa.",
  },
  slots: {
    heavyTitle: "Model Heavy",
    heavyDescription:
      "Odpowiada za złożone planowanie: schematy dopasowania CV, kierunek stylu wizualnego i strukturę profilu.",
    workhorseTitle: "Model Workhorse",
    workhorseDescription:
      "Odpowiada za szybkie wykonanie: generowanie dopasowanego HTML/CSS CV na podstawie planu modelu Heavy.",
  },
};

export default appConfig;
