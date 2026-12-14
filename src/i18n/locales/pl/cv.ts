const cv = {
  tracker: {
    title: "Tracker CV",
    titleWithSpace: "{{space}} — Tracker CV",
    subtitle:
      "Śledź pracodawców, ogłoszenia, statusy aplikacji i dopasowane CV.",
    importListing: "Importuj ogłoszenie",
    addApplication: "Dodaj aplikację",
    allCount: "Wszystkie ({{count}})",
    statusCount: "{{status}} ({{count}})",
    searchPlaceholder:
      "Filtruj według pracodawcy, stanowiska, lokalizacji lub notatek…",
    columns: {
      employerRole: "Pracodawca i stanowisko",
      status: "Status",
      applied: "Aplikowano",
      updated: "Zaktualizowano",
      actions: "Akcje",
    },
    empty: {
      none: "Brak jeszcze śledzonych aplikacji.",
      noMatch: "Żadna aplikacja nie pasuje do bieżących filtrów.",
    },
    importFromSource: "Importuj z adresu URL / zrzutu ekranu",
    addFirstApplication: "Dodaj pierwszą aplikację",
    tooltips: {
      openPosting: "Otwórz ogłoszenie",
      inspect: "Pokaż aplikację",
      edit: "Edytuj aplikację",
      delete: "Usuń aplikację",
    },
    loadFailed: "Nie udało się załadować aplikacji.",
    aiFallback: "AI",
    scaffoldedNotice:
      "Ogłoszenie wypełniono przy użyciu {{model}}. Sprawdź pola poniżej przed zapisaniem.",
    scaffoldedNoticeVia:
      "Ogłoszenie wypełniono przy użyciu {{model}} przez {{method}}. Sprawdź pola poniżej przed zapisaniem.",
    extractUrlFailed:
      "Nie udało się wyodrębnić szczegółów ogłoszenia z tego adresu URL. Użyj zamiast tego opcji „Importuj ze zrzutu ekranu / URL”.",
    updateFailed: "Nie udało się zaktualizować aplikacji.",
    updated: "Zaktualizowano {{employer}} — {{jobTitle}}.",
    createFailed: "Nie udało się utworzyć aplikacji.",
    added: "Dodano {{employer}} — {{jobTitle}}.",
    statusUpdateFailed: "Nie udało się zaktualizować statusu.",
    deleteFailed: "Nie udało się usunąć aplikacji.",
    deleted: "Usunięto aplikację: {{employer}} — {{jobTitle}}.",
    employerFallback: "Pracodawca",
    details: {
      status: "Status",
      postingUrl: "Adres ogłoszenia",
      location: "Lokalizacja",
      salaryRange: "Widełki wynagrodzenia",
      contact: "Kontakt",
      applied: "Aplikowano",
      jobDescription: "Opis stanowiska",
      notes: "Notatki o pracodawcy i dostosowaniu CV",
    },
    form: {
      editTitle: "Edytuj aplikację",
      addTitle: "Dodaj nową aplikację CV",
      importButton: "Importuj ze zrzutu ekranu / URL",
      employerName: "Nazwa pracodawcy",
      employerNamePlaceholder: "np. Acme Corp",
      jobTitle: "Stanowisko",
      jobTitlePlaceholder: "np. Senior .NET Engineer",
      jobUrl: "Adres URL ogłoszenia (opcjonalnie)",
      fillTooltip: "Pobierz i automatycznie wypełnij pola z tego adresu URL",
      filling: "Wypełnianie…",
      fill: "Wypełnij z URL",
      status: "Status",
      location: "Lokalizacja / tryb pracy (opcjonalnie)",
      locationPlaceholder: "Zdalnie / Hybrydowo — Warszawa",
      salaryRange: "Widełki wynagrodzenia (opcjonalnie)",
      salaryRangePlaceholder: "np. 22k - 28k PLN B2B",
      contactPerson: "Osoba kontaktowa / rekruter (opcjonalnie)",
      contactEmail: "E-mail kontaktowy (opcjonalnie)",
      jobDescription: "Opis stanowiska / wymagania",
      jobDescriptionPlaceholder:
        "Wklej tutaj treść ogłoszenia (używana przez model Heavy AI do dopasowania CV)…",
      notes: "Notatki o pracodawcy i dostosowaniu CV (opcjonalnie)",
      notesPlaceholder:
        "Kontekst firmy, informacje o poleceniu, konkretne projekty lub umiejętności do podkreślenia dla tego pracodawcy…",
      saveChanges: "Zapisz zmiany",
    },
    deleteDialog: {
      title: "Usuń aplikację",
      confirm:
        "Usunąć aplikację <strong>{{employer}} — {{jobTitle}}</strong>? Tej operacji nie można cofnąć.",
    },
  },
  generated: {
    title: "Spersonalizowane CV ({{count}})",
    refresh: "Odśwież wersje CV",
    mode: {
      twoTier: "Heavy → Workhorse",
      heavyOnly: "Tylko Heavy",
      workhorseOnly: "Tylko Workhorse",
    },
    includePhoto: "Dołącz zdjęcie kandydata do CV",
    instructions: "Dodatkowe instrukcje generowania (opcjonalnie)",
    instructionsPlaceholder:
      "np. Maksymalnie 1 strona, wyróżnij rozproszone systemy .NET, subtelne granatowe akcenty…",
    generate: {
      heavy: "Wygeneruj CV (tylko Heavy)",
      workhorse: "Wygeneruj CV (tylko Workhorse)",
      personalized: "Wygeneruj spersonalizowane CV",
    },
    regenerate: {
      heavy: "Wygeneruj CV ponownie (tylko Heavy)",
      workhorse: "Wygeneruj CV ponownie (tylko Workhorse)",
      personalized: "Wygeneruj ponownie spersonalizowane CV",
    },
    loading: "Ładowanie wersji CV…",
    empty: {
      heavy:
        "Nie wygenerowano jeszcze dopasowanych CV. Opcja „Tylko Heavy” tworzy ostylowany HTML + PDF bezpośrednio modelem Heavy przez Hangfire.",
      workhorse:
        "Nie wygenerowano jeszcze dopasowanych CV. Opcja „Tylko Workhorse” pomija model Heavy i tworzy dopasowany HTML + PDF bezpośrednio przez Hangfire.",
      twoTier:
        "Nie wygenerowano jeszcze dopasowanych CV. Kliknij powyżej, aby uruchomić dwuetapowe generowanie Heavy → Workhorse przez Hangfire.",
    },
    status: {
      pending: "W kolejce Hangfire",
      fetchingJob: "Pobieranie adresu ogłoszenia",
      planning: "Planowanie modelem Heavy",
      generating: "Workhorse tworzy CV",
      renderingPdf: "Generowanie PDF A4",
      completed: "Ukończono",
      failed: "Niepowodzenie",
    },
    tooltips: {
      preview: "Podejrzyj CV i plan",
      download: "Pobierz PDF",
      delete: "Usuń wersję",
    },
    loadFailed: "Nie udało się załadować wygenerowanych CV.",
    enqueueFailed: "Nie udało się dodać zadania generowania CV do kolejki.",
    queued: {
      heavy:
        "CV v{{version}} w kolejce Hangfire (tylko Heavy — bezpośrednie generowanie).",
      workhorse:
        "CV v{{version}} w kolejce Hangfire (tylko Workhorse — szybkie bezpośrednie generowanie).",
      twoTier:
        "CV v{{version}} w kolejce Hangfire. Model Heavy zaplanuje, a następnie Workhorse wygeneruje.",
    },
    previewLoadFailed: "Nie udało się załadować podglądu CV.",
    downloadFailed: "Nie udało się pobrać PDF tej wersji CV.",
    deleteFailed: "Nie udało się usunąć wersji CV.",
    preview: {
      title: "{{employer}} — Dopasowane CV",
      titleWithVersion: "{{employer}} — Dopasowane CV v{{version}}",
      renderedTab: "Podgląd wyrenderowanego CV",
      blueprintTab: "Plan modelu Heavy (JSON)",
      loading: "Ładowanie podglądu CV…",
      iframeTitle: "Podgląd dopasowanego CV",
      noBlueprint:
        "Nie zapisano osobnego planu Heavy (wygenerowano w trybie bezpośrednim jednego modelu).",
      print: "Drukuj / zapisz PDF",
    },
  },
  import: {
    title: "Importuj / wypełnij ogłoszenie",
    subtitle:
      "Automatycznie wypełnij dane aplikacji z adresu URL, zrzutów ekranu lub wklejonego tekstu",
    model: {
      title: "Model AI do ekstrakcji",
      hint: "Wybierz model obsługujący obrazy, gdy przesyłasz zrzuty ekranu ogłoszenia.",
      heavy: "Model Heavy",
      workhorse: "Workhorse",
    },
    urlLabel: "Adres URL ogłoszenia",
    urlHelper:
      "Obsługuje standardowe strony HTML oraz portale renderowane w JS. Jeśli ogłoszenie jest za ekranem logowania (np. LinkedIn), upuść lub wklej zrzut ekranu poniżej.",
    upload: "Prześlij zrzuty ekranu / pliki",
    pasteHint: "Lub naciśnij Ctrl+V / ⌘V, aby wkleić",
    dropzone: {
      hint: "Upuść zrzuty ekranu PNG, JPG, WEBP, GIF (możesz dodać kilka) lub pliki PDF / TXT / ZIP",
      hintWithLimit:
        "Upuść zrzuty ekranu PNG, JPG, WEBP, GIF (możesz dodać kilka) lub pliki PDF / TXT / ZIP · do {{max}} MB na plik",
    },
    rawText: "Dodatkowy / wklejony tekst ogłoszenia (opcjonalnie)",
    rawTextPlaceholder:
      "Opcjonalnie wklej treść opisu stanowiska, wiadomość od rekrutera lub dodatkowy kontekst…",
    extracting: "Wyodrębnianie przy użyciu modelu {{model}}…",
    extract: "Wyodrębnij i wypełnij formularz ({{model}})",
    extractFailed: "Model {{model}} nie zdołał wyodrębnić ogłoszenia.",
    fileTooLarge: "Plik „{{name}}” przekracza skonfigurowany limit {{max}} MB.",
  },
};

export default cv;
