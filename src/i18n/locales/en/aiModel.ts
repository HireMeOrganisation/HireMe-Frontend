const aiModel = {
  provider: {
    label: "Provider",
    openAiCompatible: "OpenAI-Compatible (OpenAI, OpenRouter, Ollama, Gemini)",
    antigravity: "Antigravity Agent (agy CLI)",
  },
  baseUrl: {
    label: "Base URL",
    opencodeHelper:
      "Default: https://opencode.ai/inference/go/v1 (sends x-opencode-session & custom User-Agent)",
  },
  apiKey: {
    loaded:
      "API key loaded from <code>appsettings</code> (<code>{{key}}</code>).",
    missing:
      "No API key set in <code>appsettings</code>. Configure <code>{{key}}</code> in <code>appsettings*.json</code>.",
  },
  wireFormat: {
    label: "Wire Format",
  },
  effort: {
    label: "Reasoning Effort",
    default: "Default (omit)",
    none: "None (disabled)",
    low: "Low",
    medium: "Medium",
    high: "High",
    xhigh: "Extra High (xhigh)",
    max: "Max",
  },
  agy: {
    executablePath: "agy Executable Path",
    executablePathHelper: "Uses 'agy' from PATH or ~/.local/bin/agy",
    customAgent: "Custom Agent (optional)",
    customAgentPlaceholder: "Leave blank for default agy agent",
  },
  model: {
    label: "Model",
    placeholder: "Pick via Fetch Models or type a model ID",
    placeholderAgy: "Pick via Fetch Models or leave blank for default",
  },
  timeout: {
    label: "Timeout (s)",
    helper: "0 = no timeout",
  },
  temperature: {
    label: "Temperature",
  },
  maxTokens: {
    label: "Max Tokens",
  },
  roles: {
    architect: "Architect",
    builder: "Builder",
  },
  actions: {
    fetchModels: "Fetch Models",
    testConnection: "Test Connection",
    saveSlot: "Save {{slot}} Slot",
  },
  test: {
    output: "Output: {{output}}",
  },
  feedback: {
    fetchModelsFailed: "Failed to contact backend for model discovery.",
    discoveryFailed: "Model discovery failed.",
    modelsLoaded_one: "Loaded {{count}} model.",
    modelsLoaded_other: "Loaded {{count}} models.",
    testFailed: "Request failed while testing connection.",
    saveFailed: "Failed to save AI slot configuration.",
    saved: "{{title}} configuration saved.",
  },
};

export default aiModel;
