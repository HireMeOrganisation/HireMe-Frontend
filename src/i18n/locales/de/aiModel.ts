const aiModel = {
  provider: {
    label: "Anbieter",
    openAiCompatible: "OpenAI-kompatibel (OpenAI, OpenRouter, Ollama, Gemini)",
    antigravity: "Antigravity Agent (agy CLI)",
  },
  baseUrl: {
    label: "Basis-URL",
    opencodeHelper:
      "Standard: https://opencode.ai/inference/go/v1 (sendet x-opencode-session & benutzerdefinierten User-Agent)",
  },
  apiKey: {
    loaded:
      "API-Schlüssel aus <code>appsettings</code> geladen (<code>{{key}}</code>).",
    missing:
      "Kein API-Schlüssel in <code>appsettings</code> gesetzt. Konfiguriere <code>{{key}}</code> in <code>appsettings*.json</code>.",
  },
  wireFormat: {
    label: "Übertragungsformat",
  },
  effort: {
    label: "Reasoning-Aufwand",
    default: "Standard (auslassen)",
    none: "Keiner (deaktiviert)",
    low: "Niedrig",
    medium: "Mittel",
    high: "Hoch",
    xhigh: "Sehr hoch (xhigh)",
    max: "Maximal",
  },
  agy: {
    executablePath: "agy-Programmpfad",
    executablePathHelper: "Verwendet 'agy' aus PATH oder ~/.local/bin/agy",
    customAgent: "Eigener Agent (optional)",
    customAgentPlaceholder: "Leer lassen für Standard-agy-Agent",
  },
  model: {
    label: "Modell",
    placeholder: "Über „Modelle abrufen“ wählen oder eine Modell-ID eingeben",
    placeholderAgy:
      "Über „Modelle abrufen“ wählen oder leer lassen für Standard",
  },
  timeout: {
    label: "Timeout (s)",
    helper: "0 = kein Timeout",
  },
  temperature: {
    label: "Temperatur",
  },
  maxTokens: {
    label: "Max. Tokens",
  },
  roles: {
    architect: "Architekt",
    builder: "Generator",
  },
  actions: {
    fetchModels: "Modelle abrufen",
    testConnection: "Verbindung testen",
    saveSlot: "{{slot}}-Slot speichern",
  },
  test: {
    output: "Ausgabe: {{output}}",
  },
  feedback: {
    fetchModelsFailed:
      "Backend konnte zum Abrufen der Modelle nicht erreicht werden.",
    discoveryFailed: "Modellabruf fehlgeschlagen.",
    modelsLoaded_one: "{{count}} Modell geladen.",
    modelsLoaded_other: "{{count}} Modelle geladen.",
    testFailed: "Anfrage beim Testen der Verbindung fehlgeschlagen.",
    saveFailed: "KI-Slot-Konfiguration konnte nicht gespeichert werden.",
    saved: "Konfiguration für {{title}} gespeichert.",
  },
};

export default aiModel;
