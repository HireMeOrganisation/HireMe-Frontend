const users = {
  title: "Manage Users",
  subtitle:
    "Manage accounts, toggle Operator privileges, reset passwords, disable or ban users.",
  searchPlaceholder: "Search by username or email...",
  empty: "No users found.",
  self: "You",
  banReason: "Reason: {{reason}}",
  bannedTooltip: "User is banned",
  table: {
    user: "User",
    status: "Status",
    joined: "Joined",
    active: "Active",
    op: "Op",
    actions: "Actions",
  },
  status: {
    banned: "Banned",
    active: "Active",
    disabled: "Disabled",
  },
  fields: {
    username: "Username",
    email: "Email",
    password: "Password",
    passwordHelper: "Minimum 8 characters",
    active: "Active",
    operator: "Operator (Op)",
  },
  actions: {
    create: "Create User",
    changePassword: "Change Password",
    unban: "Unban User",
    ban: "Ban User",
    forceSignOut: "Force Sign Out (Invalidate Tokens)",
    deleteUser: "Delete User",
  },
  createDialog: {
    title: "Create New User",
  },
  passwordDialog: {
    title: "Change Password — {{name}}",
    description:
      "Setting a new password will immediately invalidate all active sessions for this user.",
    newPassword: "New Password",
    submit: "Update Password",
  },
  banDialog: {
    title: "Ban User — {{name}}",
    description:
      "Banned users are logged out immediately and blocked from signing in until unbanned.",
    reason: "Ban Reason (optional)",
    submit: "Ban User",
  },
  deleteDialog: {
    title: "Delete User — {{name}}",
    message:
      "Are you sure you want to permanently delete <strong>{{name}}</strong> ({{email}})? This action cannot be undone.",
    submit: "Delete Permanently",
  },
  feedback: {
    loadFailed: "Failed to load users.",
    toggleActiveFailed: "Failed to update active status.",
    activeEnabled: "{{name}} is now enabled.",
    activeDisabled: "{{name}} is now disabled.",
    toggleOpFailed: "Failed to toggle operator status.",
    opGranted: "{{name}} was granted Op privileges.",
    opRevoked: "{{name}}'s Op privileges were revoked.",
    unbanFailed: "Failed to unban user.",
    unbanned: "{{name}} has been unbanned.",
    banFailed: "Failed to ban user.",
    banned: "{{name}} has been banned and logged out.",
    changePasswordFailed: "Failed to change password.",
    passwordUpdated:
      "Password updated for {{name}}. Existing sessions were invalidated.",
    invalidateSessionsFailed: "Failed to invalidate user sessions.",
    sessionsInvalidated: "Invalidated all active sessions for {{name}}.",
    deleteFailed: "Failed to delete user.",
    deleted: "User {{name}} permanently deleted.",
    createFailed: "Failed to create user.",
    created: "Created user {{name}}.",
  },
};

export default users;
