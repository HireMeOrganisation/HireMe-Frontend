const appConfig = {
  title: "App Configuration",
  subtitle:
    "Manage authentication controls and AI model providers. API keys are configured in backend <code>appsettings*.json</code>.",
  loading: "Loading configuration...",
  tabs: {
    general: "General & Security",
    aiModels: "AI Models",
  },
  general: {
    title: "Authentication & Access",
    enableLogin: "Enable User Login",
    enableRegistration: "Enable New User Registration",
    enablePasswordReset: "Enable Password Reset Emails",
    enableTurnstile: "Require Cloudflare Turnstile Verification",
    aiUploads: "AI & Uploads",
    enableDirectAiChat: "Enable Direct AI Profile Chat (Space Data)",
    maxFileSize: "Max Profile Import File Size (MB)",
    maxFileSizeHelper:
      "Maximum size per uploaded PDF, TXT, or ZIP file in Space Data AI Import (0 = unlimited).",
  },
  save: "Save Settings",
  feedback: {
    loadFailed: "Failed to load application configuration.",
    saveFailed: "Failed to save settings.",
    saved: "General & security settings saved.",
  },
  slots: {
    heavyTitle: "Heavy Model",
    heavyDescription:
      "Handles complex planning: CV tailoring blueprints, visual style direction, and profile structuring.",
    workhorseTitle: "Workhorse Model",
    workhorseDescription:
      "Handles fast execution: generating tailored CV HTML/CSS from the Heavy model's blueprint.",
  },
};

export default appConfig;
