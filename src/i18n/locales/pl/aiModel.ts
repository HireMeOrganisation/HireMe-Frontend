const aiModel = {
  provider: {
    label: "Dostawca",
    openAiCompatible: "Zgodny z OpenAI (OpenAI, OpenRouter, Ollama, Gemini)",
    antigravity: "Agent Antigravity (agy CLI)",
  },
  baseUrl: {
    label: "Bazowy URL",
    opencodeHelper:
      "Domyślnie: https://opencode.ai/inference/go/v1 (wysyła x-opencode-session i własny User-Agent)",
  },
  apiKey: {
    loaded:
      "Klucz API wczytany z <code>appsettings</code> (<code>{{key}}</code>).",
    missing:
      "Brak klucza API w <code>appsettings</code>. Skonfiguruj <code>{{key}}</code> w <code>appsettings*.json</code>.",
  },
  wireFormat: {
    label: "Format transmisji",
  },
  effort: {
    label: "Poziom rozumowania",
    default: "Domyślny (pomiń)",
    none: "Brak (wyłączony)",
    low: "Niski",
    medium: "Średni",
    high: "Wysoki",
    xhigh: "Bardzo wysoki (xhigh)",
    max: "Maksymalny",
  },
  agy: {
    executablePath: "Ścieżka do agy",
    executablePathHelper: "Używa 'agy' z PATH lub ~/.local/bin/agy",
    customAgent: "Własny agent (opcjonalnie)",
    customAgentPlaceholder: "Pozostaw puste, aby użyć domyślnego agenta agy",
  },
  model: {
    label: "Model",
    placeholder:
      "Wybierz przez „Pobierz modele” lub wpisz identyfikator modelu",
    placeholderAgy:
      "Wybierz przez „Pobierz modele” lub pozostaw puste dla domyślnego",
  },
  timeout: {
    label: "Limit czasu (s)",
    helper: "0 = bez limitu czasu",
  },
  temperature: {
    label: "Temperatura",
  },
  maxTokens: {
    label: "Maks. tokenów",
  },
  roles: {
    architect: "Architekt",
    builder: "Generator",
  },
  actions: {
    fetchModels: "Pobierz modele",
    testConnection: "Testuj połączenie",
    saveSlot: "Zapisz slot {{slot}}",
  },
  test: {
    output: "Wynik: {{output}}",
  },
  feedback: {
    fetchModelsFailed:
      "Nie udało się połączyć z backendem, aby pobrać listę modeli.",
    discoveryFailed: "Pobieranie listy modeli nie powiodło się.",
    modelsLoaded_one: "Załadowano {{count}} model.",
    modelsLoaded_few: "Załadowano {{count}} modele.",
    modelsLoaded_many: "Załadowano {{count}} modeli.",
    modelsLoaded_other: "Załadowano {{count}} modelu.",
    testFailed: "Żądanie nie powiodło się podczas testowania połączenia.",
    saveFailed: "Nie udało się zapisać konfiguracji slotu AI.",
    saved: "Zapisano konfigurację: {{title}}.",
  },
};

export default aiModel;
