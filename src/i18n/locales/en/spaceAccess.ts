const spaceAccess = {
  title: "{{name}} — Space Access",
  subtitle:
    "Manage who can access this space. Moderators can manage profile data, CV applications, and mailbox messages, while only the Owner (or an Op) can grant or revoke moderator access.",
  loading: "Loading access list...",
  loadError: "Failed to load space access settings.",
  unavailable: "Access data unavailable.",
  grantError: "Failed to grant access.",
  grantSuccess: "Moderator access granted.",
  revokeError: "Failed to revoke access.",
  revokeSuccess: "Revoked moderator access for {{username}}.",
  userFallback: "user",
  moderatorNotice:
    "You have Moderator access to this space. Only the Space Owner can add or remove moderators.",
  ownerSection: "Space Owner",
  grantTitle: "Grant Moderator Access",
  grantLabel: "Username or Email",
  grantPlaceholder: "Enter an existing user's username or email...",
  addMod: "Add Mod",
  revokeTooltip: "Revoke Moderator Access",
  columns: {
    moderator: "Moderator",
    role: "Role",
    added: "Added",
    actions: "Actions",
  },
  empty: "No moderators have been added to this space yet.",
};

export default spaceAccess;
