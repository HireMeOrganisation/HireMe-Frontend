const spaces = {
  mySpaces: {
    subtitle: "Spaces (person profiles) that you own or moderate.",
  },
  allSpaces: {
    subtitle: "Operator view of every space across the entire application.",
  },
  list: {
    loadError: "Failed to load spaces.",
    deleteError: "Failed to delete space.",
    deleted: 'Space "{{name}}" deleted.',
    createSpace: "Create Space",
    searchPlaceholder:
      "Search by space name, person name, contact email, or owner...",
    columns: {
      spaceProfile: "Space / Profile",
      contactEmail: "Contact Email",
      access: "Access",
      updated: "Updated",
      actions: "Actions",
    },
    roles: {
      opAccess: "Op Access",
      member: "Member",
    },
    empty: {
      mine: "You don't have any spaces yet.",
      search: "No spaces found matching your query.",
    },
    modsCount: "Mods: {{count}}",
    tooltips: {
      profileData: "Profile Data",
      spaceAccess: "Space Access",
      deleteSpace: "Delete Space",
    },
    deleteDialog: {
      title: "Delete Space — {{name}}",
      body: "Are you sure you want to permanently delete <strong>{{name}}</strong>? All profile data, tracked applications, generated CVs, and mailbox messages in this space will be removed.",
      confirm: "Delete Space",
    },
  },
  create: {
    subtitle:
      "A Space represents a person / candidate profile with its own CV data, application tracker, mailbox forwarding alias, and moderators.",
    validation: {
      nameMin: "Space name must be at least 2 characters.",
      fullNameMin: "Person's full name must be at least 2 characters.",
    },
    error: "Failed to create space.",
    fields: {
      name: {
        label: "Space Name",
        placeholder: "e.g. Alex — Backend Engineer",
        helper: "Short label shown in the sidebar and spaces list.",
      },
      fullName: {
        label: "Person's Full Name",
        placeholder: "e.g. Alex Kowalski",
        helper: "The name that will appear on generated CVs.",
      },
      headline: {
        label: "Headline / Target Role (optional)",
        placeholder: "e.g. Senior .NET & React Full-Stack Developer",
      },
      contactEmail: {
        label: "Contact / Forwarding Email (optional)",
        helper:
          "Displayed on CVs and used for matching forwarded employer emails (separate from your login email).",
      },
      description: {
        label: "Description (optional)",
        placeholder: "Optional notes about this profile or target market.",
      },
      aiStyleGuidance: {
        label: "Initial AI CV Style Guidance (optional)",
        placeholder:
          "e.g. Clean single-page modern layout, slate blue accents, concise metric-driven bullets.",
        helper:
          "You can expand full work history, skills, education, and styling on the next screen.",
      },
    },
    submit: "Create Space & Fill Profile",
  },
};

export default spaces;
