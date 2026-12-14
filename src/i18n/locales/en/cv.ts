const cv = {
  tracker: {
    title: "CV Tracker",
    titleWithSpace: "{{space}} — CV Tracker",
    subtitle:
      "Track employers, job postings, application states, and tailored CVs.",
    importListing: "Import Listing",
    addApplication: "Add Application",
    allCount: "All ({{count}})",
    statusCount: "{{status}} ({{count}})",
    searchPlaceholder: "Filter by employer, job title, location, or notes...",
    columns: {
      employerRole: "Employer & Role",
      status: "Status",
      applied: "Applied",
      updated: "Updated",
      actions: "Actions",
    },
    empty: {
      none: "No applications tracked yet.",
      noMatch: "No applications match the current filters.",
    },
    importFromSource: "Import from URL / Screenshot",
    addFirstApplication: "Add First Application",
    tooltips: {
      openPosting: "Open Job Posting",
      inspect: "Inspect Application",
      edit: "Edit Application",
      delete: "Delete Application",
    },
    loadFailed: "Failed to load applications.",
    aiFallback: "AI",
    scaffoldedNotice:
      "Scaffolded listing using {{model}}. Review the fields below before saving.",
    scaffoldedNoticeVia:
      "Scaffolded listing using {{model}} via {{method}}. Review the fields below before saving.",
    extractUrlFailed:
      "Could not extract listing details from that URL. Try 'Import from Screenshot / URL' instead.",
    updateFailed: "Failed to update application.",
    updated: "Updated {{employer}} — {{jobTitle}}.",
    createFailed: "Failed to create application.",
    added: "Added {{employer}} — {{jobTitle}}.",
    statusUpdateFailed: "Failed to update status.",
    deleteFailed: "Failed to delete application.",
    deleted: "Deleted application: {{employer}} — {{jobTitle}}.",
    employerFallback: "Employer",
    details: {
      status: "Status",
      postingUrl: "Posting URL",
      location: "Location",
      salaryRange: "Salary Range",
      contact: "Contact",
      applied: "Applied",
      jobDescription: "Job Description",
      notes: "Employer & Tailoring Notes",
    },
    form: {
      editTitle: "Edit Application",
      addTitle: "Add New CV Application",
      importButton: "Import from Screenshot / URL",
      employerName: "Employer Name",
      employerNamePlaceholder: "e.g. Acme Corp",
      jobTitle: "Job Title",
      jobTitlePlaceholder: "e.g. Senior .NET Engineer",
      jobUrl: "Job Posting URL (optional)",
      fillTooltip: "Fetch & auto-fill fields from this URL",
      filling: "Filling...",
      fill: "Fill from URL",
      status: "Status",
      location: "Location / Work Mode (optional)",
      locationPlaceholder: "Remote / Hybrid — Warsaw",
      salaryRange: "Salary Range (optional)",
      salaryRangePlaceholder: "e.g. 22k - 28k PLN B2B",
      contactPerson: "Contact / Recruiter Name (optional)",
      contactEmail: "Contact Email (optional)",
      jobDescription: "Job Description / Requirements",
      jobDescriptionPlaceholder:
        "Paste the job posting text here (used by the Heavy AI model to tailor your CV)...",
      notes: "Employer & Tailoring Notes (optional)",
      notesPlaceholder:
        "Company context, referral info, specific projects or skills to emphasize for this employer...",
      saveChanges: "Save Changes",
    },
    deleteDialog: {
      title: "Delete Application",
      confirm:
        "Delete <strong>{{employer}} — {{jobTitle}}</strong>? This cannot be undone.",
    },
  },
  generated: {
    title: "Personalized CV ({{count}})",
    refresh: "Refresh CV versions",
    mode: {
      twoTier: "Heavy → Workhorse",
      heavyOnly: "Heavy Only",
      workhorseOnly: "Workhorse Only",
    },
    includePhoto: "Include candidate CV photo",
    instructions: "Extra Instructions for Generation (optional)",
    instructionsPlaceholder:
      "e.g. Keep strictly 1 page, highlight distributed .NET systems, subtle navy accents...",
    generate: {
      heavy: "Generate CV (Heavy Only)",
      workhorse: "Generate CV (Workhorse Only)",
      personalized: "Generate Personalized CV",
    },
    regenerate: {
      heavy: "Regenerate CV (Heavy Only)",
      workhorse: "Regenerate CV (Workhorse Only)",
      personalized: "Regenerate Personalized CV",
    },
    loading: "Loading CV versions...",
    empty: {
      heavy:
        "No tailored CVs generated yet. Heavy Only generates styled HTML + PDF directly with your Heavy model via Hangfire.",
      workhorse:
        "No tailored CVs generated yet. Workhorse Only skips the Heavy model and generates tailored HTML + PDF directly via Hangfire.",
      twoTier:
        "No tailored CVs generated yet. Click above to run the Heavy → Workhorse AI pipeline via Hangfire.",
    },
    status: {
      pending: "Queued in Hangfire",
      fetchingJob: "Fetching Job URL",
      planning: "Heavy Model Planning",
      generating: "Workhorse Building CV",
      renderingPdf: "Rendering A4 PDF",
      completed: "Completed",
      failed: "Failed",
    },
    tooltips: {
      preview: "Preview CV & Blueprint",
      download: "Download PDF",
      delete: "Delete Version",
    },
    loadFailed: "Failed to load generated CVs.",
    enqueueFailed: "Failed to enqueue CV generation job.",
    queued: {
      heavy:
        "Queued CV v{{version}} in Hangfire (Heavy only — direct generation).",
      workhorse:
        "Queued CV v{{version}} in Hangfire (Workhorse only — fast direct generation).",
      twoTier:
        "Queued CV v{{version}} in Hangfire. Heavy model will plan, then Workhorse will generate.",
    },
    previewLoadFailed: "Failed to load CV preview.",
    downloadFailed: "Failed to download PDF for this CV version.",
    deleteFailed: "Failed to delete CV version.",
    preview: {
      title: "{{employer}} — Tailored CV",
      titleWithVersion: "{{employer}} — Tailored CV v{{version}}",
      renderedTab: "Rendered CV Preview",
      blueprintTab: "Heavy Model Blueprint (JSON)",
      loading: "Loading CV preview...",
      iframeTitle: "Tailored CV Preview",
      noBlueprint:
        "No separate Heavy blueprint recorded (generated in direct single-model mode).",
      print: "Print / Save PDF",
    },
  },
  import: {
    title: "Import / Scaffold Job Listing",
    subtitle:
      "Auto-fill application details from a job URL, screenshot(s), or pasted text",
    model: {
      title: "AI Extraction Model",
      hint: "Choose a vision-capable model when uploading job screenshots.",
      heavy: "Heavy Model",
      workhorse: "Workhorse",
    },
    urlLabel: "Job Posting URL",
    urlHelper:
      "Supports standard HTML and JS-rendered job boards. If a listing is behind a login wall (e.g. LinkedIn), drop or paste a screenshot below.",
    upload: "Upload Screenshots / Files",
    pasteHint: "Or press Ctrl+V / ⌘V to paste",
    dropzone: {
      hint: "Drop PNG, JPG, WEBP, GIF screenshots (multiple parts supported) or PDF / TXT / ZIP files",
      hintWithLimit:
        "Drop PNG, JPG, WEBP, GIF screenshots (multiple parts supported) or PDF / TXT / ZIP files · up to {{max}} MB per file",
    },
    rawText: "Additional / Pasted Listing Text (optional)",
    rawTextPlaceholder:
      "Optionally paste raw job description text, recruiter message, or extra context...",
    extracting: "Extracting with {{model}} Model...",
    extract: "Extract & Fill Form ({{model}})",
    extractFailed: "{{model}} model failed to extract the job listing.",
    fileTooLarge: "File '{{name}}' exceeds the configured {{max}} MB limit.",
  },
};

export default cv;
