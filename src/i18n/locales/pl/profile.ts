const profile = {
  loading: "Wczytywanie profilu przestrzeni…",
  header: {
    title: "{{name}} — Dane profilu",
    subtitle:
      "Główny profil kandydata używany przez modele AI Heavy i Workhorse podczas dopasowywania CV.",
  },
  actions: {
    aiChatEditor: "Edytor czatu AI",
    aiImport: "Import AI",
    saveProfileData: "Zapisz dane profilu",
  },
  tabs: {
    basics: "Podstawy i skrzynka",
    experience: "Doświadczenie ({{count}})",
    education: "Wykształcenie i certyfikaty ({{count}})",
    skills: "Umiejętności i projekty ({{count}})",
    aiStyle: "Styl AI i notatki",
  },
  basics: {
    identity: {
      title: "Tożsamość przestrzeni i skrzynki",
      spaceName: "Nazwa przestrzeni",
      fullName: "Imię i nazwisko osoby",
      description: "Opis",
      contactEmail: "E-mail kontaktowy (do CV i przekierowań)",
      contactEmailHelper:
        "Wpisz ten e-mail do CV. Przekieruj przychodzące odpowiedzi na alias poniżej.",
      forwardingAddress: "Dedykowany adres przekierowania skrzynki",
      forwardingFallback:
        "Skonfiguruj Email:Address w pliku appsettings.json backendu",
      copyForwarding: "Kopiuj adres przekierowania",
      forwardingHelper:
        "Skonfiguruj u swojego dostawcy poczty przekierowanie na ten adres, aby odpowiedzi pracodawców trafiały prosto do skrzynki tej przestrzeni.",
    },
    contact: {
      title: "Kontakt i podsumowanie kandydata",
      photoTitle: "Zdjęcie portretowe do CV (opcjonalnie)",
      photoHint:
        "Automatycznie osadzane w generowanych CV, gdy jest włączone (PNG, JPG lub WEBP).",
      changePhoto: "Zmień zdjęcie",
      uploadPhoto: "Prześlij zdjęcie",
      headline: "Nagłówek zawodowy",
      headlinePlaceholder: "Senior Software Engineer",
      phoneLabel: "Dodaj numer telefonu",
      phonePlaceholder: "np. +48 500 123 456",
      location: "Lokalizacja",
      locationPlaceholder: "Warszawa, Polska (zdalnie)",
      website: "Strona / portfolio",
      linkedIn: "Adres LinkedIn",
      gitHub: "Adres GitHub",
      summary: "Podsumowanie zawodowe",
      summaryPlaceholder:
        "Zwięzły opis doświadczenia, mocnych stron i obszarów specjalizacji…",
    },
  },
  experience: {
    title: "Doświadczenie zawodowe",
    add: "Dodaj stanowisko",
    empty:
      "Nie dodano jeszcze doświadczenia zawodowego. Kliknij „{{add}}”, aby zbudować historię zawodową.",
    itemTitle: "{{role}} @ {{company}}",
    positionItem: "Stanowisko #{{index}}",
    roleFallback: "Stanowisko",
    companyFallback: "Firma",
    fields: {
      company: "Firma",
      role: "Stanowisko / rola",
      location: "Lokalizacja",
      startDate: "Data rozpoczęcia",
      endDate: "Data zakończenia",
      startPlaceholder: "np. 2023-01",
      endPlaceholder: "np. 2025-06",
      present: "Obecnie",
      currentRole: "Obecne stanowisko",
      overview: "Opis stanowiska",
      highlights: "Najważniejsze osiągnięcia / punkty (po jednym w wierszu)",
      highlightsPlaceholder:
        "Skrócenie opóźnienia p99 API o 45% dzięki wprowadzeniu cache Redis…",
    },
  },
  education: {
    title: "Wykształcenie",
    add: "Dodaj wykształcenie",
    item: "Wykształcenie #{{index}}",
    fields: {
      institution: "Instytucja",
      degree: "Stopień",
      degreePlaceholder: "B.Sc. / M.Sc.",
      fieldOfStudy: "Kierunek studiów",
      startDate: "Data rozpoczęcia",
      endDate: "Data zakończenia",
      details: "Szczegóły / wyróżnienia",
    },
  },
  certifications: {
    title: "Certyfikaty",
    add: "Dodaj certyfikat",
    fields: {
      name: "Nazwa certyfikatu",
      issuer: "Wydawca",
      date: "Data",
    },
  },
  skills: {
    title: "Umiejętności",
    placeholder:
      "Dodaj umiejętności oddzielone przecinkami (np. C#, .NET 10, PostgreSQL, React)…",
  },
  projects: {
    title: "Projekty",
    add: "Dodaj projekt",
    item: "Projekt #{{index}}",
    fields: {
      name: "Nazwa projektu",
      url: "URL",
      technologies: "Technologie",
      description: "Opis",
    },
  },
  languages: {
    title: "Języki",
    add: "Dodaj język",
    proficiency: "Poziom",
    proficiencyPlaceholder: "np. ojczysty, C1 płynny, B2",
  },
  aiStyle: {
    title: "Styl AI i wytyczne dopasowania CV",
    description:
      "Te instrukcje są przekazywane do modelu Heavy, aby generowane CV konsekwentnie odpowiadały oczekiwanemu wyglądowi, tonowi i strukturze.",
    guidance: "Styl i układ CV",
    guidancePlaceholder:
      "np. Przejrzysty, jednostronicowy, dwukolumnowy nowoczesny układ z niebieskoszarymi akcentami, typografią Inter/Roboto, mocnymi punktami opartymi na wynikach i zwięzłym podsumowaniem stosu technologicznego.",
    notes: "Dodatkowe notatki / kontekst ogólny",
    notesPlaceholder:
      "Dodatkowy kontekst, który warto przekazać modelowi AI (wkład open source, wystąpienia, informacje o relokacji/pozwoleniu na pracę, osiągnięcia, które nie pasują gdzie indziej)…",
  },
  aiImport: {
    title: "Import profilu AI i pomoc w doborze stylu",
    description:
      "Prześlij jeden lub więcej plików <strong>PDF</strong>, <strong>TXT/MD</strong> lub <strong>ZIP</strong> (np. istniejące CV lub eksport z LinkedIn) i/lub wklej poniżej notatki o karierze. Wybierz, czy analizę ma wykonać model <strong>Heavy</strong>, czy <strong>Workhorse</strong>.",
    modelLabel: "Model do użycia:",
    heavyModel: "Model Heavy (wyższa dokładność)",
    workhorseModel: "Model Workhorse (szybszy)",
    dropzone: "Przeciągnij tutaj pliki PDF, TXT, MD lub ZIP",
    chooseFiles: "Wybierz pliki",
    maxSize: "Do {{max}} MB na plik",
    noLimit: "Bez limitu rozmiaru na plik",
    zipHint:
      "Pliki PDF i tekstowe wewnątrz archiwów ZIP są wyodrębniane automatycznie",
    rawText:
      "Dodatkowy / wklejony tekst CV (opcjonalny przy przesyłaniu plików)",
    rawTextPlaceholder:
      "Opcjonalnie wklej tutaj surowy tekst CV lub dodatkowe notatki…",
    styleNotes: "Opcjonalne preferencje stylu",
    styleNotesPlaceholder:
      "np. minimalistyczny jednostronicowy układ, nacisk na systemy backendowe…",
    analyzing: "Model {{model}} analizuje twój profil…",
    parseAndFill: "Przeanalizuj i wypełnij ({{model}})",
    fileMeta: "{{name}} ({{size}})",
  },
  feedback: {
    loadError: "Nie udało się wczytać danych przestrzeni.",
    spaceNotFound: "Nie znaleziono przestrzeni.",
    photoTooLarge: "Zdjęcie przekracza skonfigurowany limit {{max}} MB.",
    photoUploaded: "Przesłano zdjęcie portretowe do CV.",
    photoUploadFailed: "Nie udało się przesłać zdjęcia CV.",
    photoRemoveFailed: "Nie udało się usunąć zdjęcia CV.",
    photoRemoved: "Usunięto zdjęcie portretowe do CV.",
    saveError: "Nie udało się zapisać danych przestrzeni.",
    saved: "Zapisano dane profilu przestrzeni.",
    fileTooLarge: "Plik „{{name}}” przekracza skonfigurowany limit {{max}} MB.",
    parseError:
      "Model {{model}} nie zdołał przetworzyć przesłanych plików/tekstu.",
    aiSuccessWithFiles_one:
      "Profil wypełniono na podstawie {{count}} przesłanego pliku przy użyciu modelu {{model}}. Przejrzyj zakładki i kliknij „{{save}}”, aby zapisać.",
    aiSuccessWithFiles_few:
      "Profil wypełniono na podstawie {{count}} przesłanych plików przy użyciu modelu {{model}}. Przejrzyj zakładki i kliknij „{{save}}”, aby zapisać.",
    aiSuccessWithFiles_many:
      "Profil wypełniono na podstawie {{count}} przesłanych plików przy użyciu modelu {{model}}. Przejrzyj zakładki i kliknij „{{save}}”, aby zapisać.",
    aiSuccessWithFiles_other:
      "Profil wypełniono na podstawie {{count}} przesłanych plików przy użyciu modelu {{model}}. Przejrzyj zakładki i kliknij „{{save}}”, aby zapisać.",
    aiSuccess:
      "Profil wypełniono przy użyciu modelu {{model}}. Przejrzyj zakładki i kliknij „{{save}}”, aby zapisać.",
  },
  fileSize: {
    bytes: "{{value}} B",
  },
  aiChat: {
    title: "Edytor profilu AI",
    subtitle: "Czatuj, aby przejrzeć lub edytować bieżące dane tej przestrzeni",
    clearChat: "Wyczyść czat",
    compactWidth: "Kompaktowa szerokość",
    expandWidth: "Rozszerz szerokość",
    heavyModel: "Model Heavy",
    workhorse: "Workhorse",
    undoLastEdit: "Cofnij ostatnią zmianę",
    saveProfile: "Zapisz profil",
    intro:
      "Powiedz modelowi <strong>{{model}}</strong>, co dodać, zmienić lub przepisać w profilu. Zmiany trafiają od razu do formularza, więc możesz je sprawdzić, cofnąć lub zapisać w dowolnej chwili.",
    suggestedPrompts: "Proponowane polecenia",
    quickPrompts: {
      tightenSummary:
        "Skróć moje podsumowanie i nadaj opisom osiągnięć większy nacisk na rezultaty",
      reviewProfile:
        "Przejrzyj mój profil i powiedz, czego brakuje lub co jest słabe",
      dedupeSkills: "Usuń duplikaty i uporządkuj listę umiejętności",
      draftStyleGuidance:
        "Napisz mocne wytyczne stylu AI dla CV na podstawie mojego doświadczenia",
    },
    you: "Ty",
    assistant: "Asystent",
    profileUpdated: "Profil zaktualizowany",
    copyReply: "Kopiuj odpowiedź",
    changesApplied: "Zmiany wprowadzone w formularzu",
    analyzing: "Model {{model}} analizuje twój profil…",
    inputPlaceholder:
      "Poproś model {{model}} o przejrzenie lub edycję profilu…",
    composerHint: "Enter, aby wysłać · Shift+Enter, aby przejść do nowej linii",
    defaultReply: "Gotowe.",
    reverted: "Cofnięto ostatnią zmianę AI.",
    requestFailed: "Nie udało się uzyskać odpowiedzi od modelu {{model}}.",
  },
};

export default profile;
