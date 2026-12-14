const profile = {
  loading: "Loading space profile...",
  header: {
    title: "{{name}} — Profile Data",
    subtitle:
      "Master candidate profile used by the Heavy and Workhorse AI models when tailoring CVs.",
  },
  actions: {
    aiChatEditor: "AI Chat Editor",
    aiImport: "AI Import",
    saveProfileData: "Save Profile Data",
  },
  tabs: {
    basics: "Basics & Mailbox",
    experience: "Experience ({{count}})",
    education: "Education & Certs ({{count}})",
    skills: "Skills & Projects ({{count}})",
    aiStyle: "AI Style & Notes",
  },
  basics: {
    identity: {
      title: "Space & Mailbox Identity",
      spaceName: "Space Name",
      fullName: "Person's Full Name",
      description: "Description",
      contactEmail: "Contact Email (CV & Forwarding Fallback)",
      contactEmailHelper:
        "Put this email on your CVs. Forward incoming replies to the alias below.",
      forwardingAddress: "Dedicated Mailbox Forwarding Address",
      forwardingFallback: "Configure Email:Address in backend appsettings.json",
      copyForwarding: "Copy forwarding address",
      forwardingHelper:
        "Set up forwarding in your email provider to this address so employer replies land directly in this space's Mailbox.",
    },
    contact: {
      title: "Candidate Contact & Summary",
      photoTitle: "CV Portrait Photo (optional)",
      photoHint:
        "Embedded automatically into generated CVs when enabled (PNG, JPG, or WEBP).",
      changePhoto: "Change Photo",
      uploadPhoto: "Upload Photo",
      headline: "Professional Headline",
      headlinePlaceholder: "Senior Software Engineer",
      phoneLabel: "Add Phone Number",
      phonePlaceholder: "e.g. +48 500 123 456",
      location: "Location",
      locationPlaceholder: "Warsaw, Poland (Remote)",
      website: "Website / Portfolio",
      linkedIn: "LinkedIn URL",
      gitHub: "GitHub URL",
      summary: "Professional Summary",
      summaryPlaceholder:
        "Concise overview of background, strengths, and focus areas...",
    },
  },
  experience: {
    title: "Work Experience",
    add: "Add Position",
    empty:
      "No work experience added yet. Click “{{add}}” to build your career history.",
    itemTitle: "{{role}} @ {{company}}",
    positionItem: "Position #{{index}}",
    roleFallback: "Role",
    companyFallback: "Company",
    fields: {
      company: "Company",
      role: "Job Title / Role",
      location: "Location",
      startDate: "Start Date",
      endDate: "End Date",
      startPlaceholder: "e.g. 2023-01",
      endPlaceholder: "e.g. 2025-06",
      present: "Present",
      currentRole: "Current role",
      overview: "Role Overview",
      highlights: "Key Achievements / Bullets (one per line)",
      highlightsPlaceholder:
        "Reduced API p99 latency by 45% by introducing Redis caching...",
    },
  },
  education: {
    title: "Education",
    add: "Add Education",
    item: "Education #{{index}}",
    fields: {
      institution: "Institution",
      degree: "Degree",
      degreePlaceholder: "B.Sc. / M.Sc.",
      fieldOfStudy: "Field of Study",
      startDate: "Start Date",
      endDate: "End Date",
      details: "Details / Honors",
    },
  },
  certifications: {
    title: "Certifications",
    add: "Add Certification",
    fields: {
      name: "Certification Name",
      issuer: "Issuer",
      date: "Date",
    },
  },
  skills: {
    title: "Skills",
    placeholder:
      "Add skills separated by commas (e.g. C#, .NET 10, PostgreSQL, React)...",
  },
  projects: {
    title: "Projects",
    add: "Add Project",
    item: "Project #{{index}}",
    fields: {
      name: "Project Name",
      url: "URL",
      technologies: "Technologies",
      description: "Description",
    },
  },
  languages: {
    title: "Languages",
    add: "Add Language",
    proficiency: "Proficiency",
    proficiencyPlaceholder: "e.g. Native, C1 Fluent, B2",
  },
  aiStyle: {
    title: "AI CV Style & Tailoring Guidance",
    description:
      "These instructions are passed to the Heavy Model so generated CVs consistently match your desired look, tone, and structure.",
    guidance: "CV Style & Layout Direction",
    guidancePlaceholder:
      "e.g. Prefer a crisp single-page two-column modern layout with slate blue accents, Inter/Roboto typography, strong quantified impact bullets, and concise technical stack summary.",
    notes: "Additional Master Notes / Raw Context",
    notesPlaceholder:
      "Any extra context the AI should know (open-source contributions, speaking, relocation/work permit info, achievements that don't fit cleanly elsewhere)...",
  },
  aiImport: {
    title: "AI Profile Import & Style Assist",
    description:
      "Upload one or more <strong>PDF</strong>, <strong>TXT/MD</strong>, or <strong>ZIP</strong> archives (such as existing resumes or a LinkedIn export), and/or paste career notes below. Choose whether to run parsing on your <strong>Heavy</strong> or <strong>Workhorse</strong> model.",
    modelLabel: "Model to use:",
    heavyModel: "Heavy Model (Higher Accuracy)",
    workhorseModel: "Workhorse Model (Faster)",
    dropzone: "Drag & drop PDF, TXT, MD, or ZIP files here",
    chooseFiles: "Choose Files",
    maxSize: "Up to {{max}} MB per file",
    noLimit: "No per-file size limit",
    zipHint: "ZIP archives automatically extract nested PDF and text files",
    rawText: "Additional / Pasted CV Text (optional when uploading files)",
    rawTextPlaceholder: "Optionally paste raw CV text or extra notes here...",
    styleNotes: "Optional Style Preferences",
    styleNotesPlaceholder:
      "e.g. Minimalist 1-page layout, strong focus on backend systems...",
    analyzing: "Analyzing with {{model}} Model...",
    parseAndFill: "Parse & Fill ({{model}})",
    fileMeta: "{{name}} ({{size}})",
  },
  feedback: {
    loadError: "Failed to load space data.",
    spaceNotFound: "Space not found.",
    photoTooLarge: "Photo exceeds the configured {{max}} MB limit.",
    photoUploaded: "CV portrait photo uploaded.",
    photoUploadFailed: "Failed to upload CV photo.",
    photoRemoveFailed: "Failed to remove CV photo.",
    photoRemoved: "CV portrait photo removed.",
    saveError: "Failed to save space data.",
    saved: "Space profile data saved.",
    fileTooLarge: "File '{{name}}' exceeds the configured {{max}} MB limit.",
    parseError: "The {{model}} model failed to parse the uploaded files/text.",
    aiSuccessWithFiles_one:
      "Profile populated from {{count}} uploaded file using the {{model}} model. Review the tabs and click '{{save}}' to persist.",
    aiSuccessWithFiles_other:
      "Profile populated from {{count}} uploaded files using the {{model}} model. Review the tabs and click '{{save}}' to persist.",
    aiSuccess:
      "Profile populated using the {{model}} model. Review the tabs and click '{{save}}' to persist.",
  },
  fileSize: {
    bytes: "{{value}} B",
  },
  aiChat: {
    title: "AI Profile Editor",
    subtitle: "Chat to review or edit this space's live data",
    clearChat: "Clear Chat",
    compactWidth: "Compact Width",
    expandWidth: "Expand Width",
    heavyModel: "Heavy Model",
    workhorse: "Workhorse",
    undoLastEdit: "Undo Last Edit",
    saveProfile: "Save Profile",
    intro:
      "Tell the <strong>{{model}}</strong> model what to add, change, or rewrite in your profile. Any edits apply straight to the form so you can inspect, Undo, or Save anytime.",
    suggestedPrompts: "Suggested Prompts",
    quickPrompts: {
      tightenSummary:
        "Tighten my summary and make my work bullets more impact-driven",
      reviewProfile: "Review my profile and tell me what's missing or weak",
      dedupeSkills: "Deduplicate and clean up my skills list",
      draftStyleGuidance:
        "Draft strong AI CV style guidance based on my background",
    },
    you: "You",
    assistant: "Assistant",
    profileUpdated: "Profile Updated",
    copyReply: "Copy reply",
    changesApplied: "Changes Applied to Form",
    analyzing: "{{model}} model is analyzing your profile...",
    inputPlaceholder: "Ask {{model}} model to review or edit your profile...",
    composerHint: "Enter to send · Shift+Enter for a new line",
    defaultReply: "Done.",
    reverted: "Reverted the last AI edit.",
    requestFailed: "Failed to get a response from the {{model}} model.",
  },
};

export default profile;
