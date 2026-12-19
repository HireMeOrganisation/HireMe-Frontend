const home = {
  hero: {
    titleLine1: "Zwalczaj ogień",
    titleAccent: "ogniem.",
    subtitle:
      "Pracodawcy odsiewają cię za pomocą oprogramowania. HireMe! pisze CV pod każdą ofertę, śledzi twoje aplikacje i zbiera odpowiedzi.",
    selfHosted: "To open source — uruchamiasz aplikację na własnym serwerze.",
    openDashboard: "Otwórz panel",
    getStarted: "Zacznij",
  },
  steps: {
    profile: {
      title: "Skonfiguruj profil raz",
      paragraph1:
        "Zaimportuj istniejące CV (PDF, TXT, Markdown, HTML lub ZIP), a następnie edytuj je, rozmawiając z AI. Jeśli przepisana wersja jest gorsza, cofnij zmianę.",
      paragraph2:
        "Każdy kandydat ma własną przestrzeń z osobnym adresem przekierowania. Przekieruj tam e-maile od pracodawców, a zostaną powiązane z odpowiednią aplikacją.",
      imageAlt: "Przestrzeń kandydata z edytorem profilu AI i skrzynką",
    },
    job: {
      title: "Wklej ofertę",
      paragraph1:
        "Podaj link, zrzut ekranu ze schowka lub plik. HireMe! odczyta ogłoszenie i wypełni aplikację za ciebie.",
      paragraph2:
        "Status, wynagrodzenie i kontakt do rekrutera są w jednym miejscu — od szkicu, przez wysłane zgłoszenie i rozmowy, aż po ofertę.",
      imageAlt: "Tracker aplikacji i importer ogłoszeń",
    },
    cv: {
      title: "Otrzymaj CV napisane pod tego pracodawcę",
      paragraph1:
        "Większy model planuje, co podkreślić i jak ma wyglądać strona. Szybszy ją buduje. W trakcie dopracowywania możesz też używać wyłącznie tego szybszego.",
      paragraph2:
        "Otrzymujesz PDF A4, który systemy ATS potrafią odczytać, oparty na twoim rzeczywistym doświadczeniu. Każda wersja jest zachowywana.",
      imageAlt: "Dwuetapowy proces generowania CV",
    },
  },
  details: {
    title: "Uruchom u siebie",
    ai: {
      term: "Twój wybór AI",
      text: "API zgodne z OpenAI (OpenAI, OpenRouter, Ollama, LiteLLM), OpenCode Go w formatach OpenAI i Anthropic lub lokalne CLI agy od Antigravity.",
    },
    agentic: {
      term: "Narzędzia agentowe",
      text: "Modele OpenCode Go mogą przeglądać PDF-y, przeszukiwać archiwa ZIP, pobierać linki do ofert i sprawdzać własny JSON oraz HTML CV w kilku turach.",
    },
    sharedSpaces: {
      term: "Współdzielone przestrzenie",
      text: "Właściciele i moderatorzy mogą udostępnić przestrzeń. Administracja (wszystkie przestrzenie, użytkownicy, Hangfire i ustawienia aplikacji) jest tylko dla Ops.",
    },
    backgroundJobs: {
      term: "Zadania w tle",
      text: "Hangfire z PostgreSQL uruchamia generowanie CV i synchronizację skrzynki. Ops mogą je sprawdzić we wbudowanym panelu.",
    },
    security: {
      term: "Bezpieczeństwo",
      text: "Klucze API i dane poczty nigdy nie opuszczają backendu. Hashowanie Argon2, tokeny podpisane RSA, blokady użytkowników i opcjonalny Turnstile.",
    },
    browserSettings: {
      term: "Ustawienia w przeglądarce",
      text: "Wykrywaj i testuj modele, przełączaj się między nimi, ustaw limity przesyłania i włączaj lub wyłączaj czat profilu.",
    },
  },
  mobile: {
    openApp: "Otwórz aplikację mobilną",
    title: "HireMe! w twojej kieszeni",
    description:
      "HireMe! Mobile to dedykowana aplikacja na iOS i Androida zbudowana jako instalowalna Progressive Web App. Łączy się z twoim własnym serwerem HireMe! i przenosi na telefon szybkie dodawanie ofert, CV oraz skrzynkę.",
    installHint:
      "Bez sklepu z aplikacjami: otwórz aplikację w Safari lub Chrome i dodaj ją do ekranu głównego. Przy pierwszym uruchomieniu podaj adres serwera (na przykład https://hireme.anims.club lub własnej instancji).",
    viewSource: "Zobacz kod źródłowy na GitHubie",
    highlights: {
      quickCapture: {
        term: "Quick Capture w drodze",
        text: "Dodaj ofertę z linku, zrzutu ekranu, zdjęcia lub PDF-a albo udostępnij ją bezpośrednio z LinkedIn lub Indeed na Androidzie.",
      },
      parity: {
        term: "Pełny zakres funkcji",
        text: "Tracker aplikacji, dopasowane CV z udostępnianiem PDF, skrzynka przestrzeni, edytor profilu i czat AI — wszystko jest na miejscu.",
      },
      install: {
        term: "Bez sklepu z aplikacjami",
        text: "Instalowalna PWA z powłoką offline i interfejsem po angielsku, niemiecku i polsku.",
      },
    },
  },
  source: {
    title: "Kod źródłowy",
    description:
      "Projekt zarządzany przez <orgLink>HireMeOrganisation</orgLink>. Wszystkie trzy repozytoria są publiczne na GitHubie — zawierają instrukcję wdrożenia, konfigurację poczty i dokumentację dostawców AI.",
    frontend: {
      text: "Aplikacja webowa, którą właśnie widzisz.",
      stack:
        "React 19 · TypeScript · Vite · Material UI 9 · Zustand · OpenAPI-TS",
    },
    backend: {
      text: "API i procesy w tle.",
      stack: ".NET 10 · PostgreSQL · Hangfire · Playwright · MailKit",
    },
    mobile: {
      text: "Dedykowana aplikacja na iOS i Androida.",
      stack: "React 19 · TypeScript · Vite · Material UI 9 · vite-plugin-pwa",
    },
  },
  license: {
    title: "Licencja",
    description:
      "HireMe! jest wolnym oprogramowaniem. Możesz je uruchamiać, analizować i ulepszać. Jeśli udostępniasz zmodyfikowaną wersję innym przez sieć, musisz opublikować swoje zmiany na tej samej licencji.",
    name: "GNU Affero General Public License v3.0",
    summary:
      "Pełny tekst licencji znajduje się w pliku LICENSE we wszystkich trzech repozytoriach.",
    copyright: "Copyright © {{year}} HireMeOrganisation",
    read: "Przeczytaj licencję",
    viewFile: "Zobacz LICENSE",
  },
  footer:
    "© {{year}} HireMeOrganisation — Szukanie pracy na własnych zasadach.",
  backToTop: "Do góry ↑",
};

export default home;
