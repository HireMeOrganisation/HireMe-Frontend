import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import BlockIcon from "@mui/icons-material/Block";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteIcon from "@mui/icons-material/Delete";
import KeyIcon from "@mui/icons-material/Key";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import { useCallback, useEffect, useState } from "react";
import {
  deleteAdminUsersDeleteByUserId,
  getAdminUsersList,
  postAdminUsersChangePassword,
  postAdminUsersCreate,
  postAdminUsersInvalidateTokens,
  postAdminUsersSetBan,
  postAdminUsersToggleActive,
  postAdminUsersToggleOp,
  type ProblemDetails,
  type UserDto,
} from "../../api";
import useUserStoreShallow from "../../stores/userState.ts";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5176";

const getErrorDetail = (error: unknown, fallback: string): string => {
  if (error && typeof error === "object" && "detail" in error) {
    const detail = (error as ProblemDetails).detail;
    if (detail) return detail;
  }
  return fallback;
};

export const ManageUsers = () => {
  const [currentUserId] = useUserStoreShallow((state) => [state.id]);

  const [users, setUsers] = useState<UserDto[]>([]);
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);

  // Create user dialog
  const [createOpen, setCreateOpen] = useState<boolean>(false);
  const [newUsername, setNewUsername] = useState<string>("");
  const [newEmail, setNewEmail] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [newIsActive, setNewIsActive] = useState<boolean>(true);
  const [newIsOp, setNewIsOp] = useState<boolean>(false);
  const [submittingCreate, setSubmittingCreate] = useState<boolean>(false);

  // Change password dialog
  const [passwordTarget, setPasswordTarget] = useState<UserDto | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState<string>("");
  const [submittingPassword, setSubmittingPassword] = useState<boolean>(false);

  // Ban dialog
  const [banTarget, setBanTarget] = useState<UserDto | null>(null);
  const [banReason, setBanReason] = useState<string>("");
  const [submittingBan, setSubmittingBan] = useState<boolean>(false);

  // Delete confirmation dialog
  const [deleteTarget, setDeleteTarget] = useState<UserDto | null>(null);
  const [submittingDelete, setSubmittingDelete] = useState<boolean>(false);

  const loadUsers = useCallback(async (searchQuery?: string) => {
    setLoading(true);
    try {
      const { data, error } = await getAdminUsersList({
        query: searchQuery?.trim() ? { search: searchQuery.trim() } : undefined,
      });

      if (error || !data) {
        setFeedback({
          severity: "error",
          message: "Failed to load users.",
        });
        return;
      }

      setUsers(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await getAdminUsersList();
      if (cancelled) return;

      if (error || !data) {
        setFeedback({
          severity: "error",
          message: "Failed to load users.",
        });
      } else {
        setUsers(data);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const replaceUser = (updated: UserDto) => {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  };

  const handleToggleActive = async (user: UserDto) => {
    if (!user.id) return;
    setBusyUserId(user.id);
    setFeedback(null);
    try {
      const { data, error } = await postAdminUsersToggleActive({
        body: { userId: user.id },
      });
      if (error || !data) {
        setFeedback({
          severity: "error",
          message: getErrorDetail(error, "Failed to update active status."),
        });
        return;
      }
      replaceUser(data);
      setFeedback({
        severity: "success",
        message: `${data.username} is now ${data.isActive ? "enabled" : "disabled"}.`,
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleToggleOp = async (user: UserDto) => {
    if (!user.id) return;
    setBusyUserId(user.id);
    setFeedback(null);
    try {
      const { data, error } = await postAdminUsersToggleOp({
        body: { userId: user.id },
      });
      if (error || !data) {
        setFeedback({
          severity: "error",
          message: getErrorDetail(error, "Failed to toggle operator status."),
        });
        return;
      }
      replaceUser(data);
      setFeedback({
        severity: "success",
        message: `${data.username} ${data.isOp ? "granted" : "revoked"} Op privileges.`,
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleUnban = async (user: UserDto) => {
    if (!user.id) return;
    setBusyUserId(user.id);
    setFeedback(null);
    try {
      const { data, error } = await postAdminUsersSetBan({
        body: { userId: user.id, isBanned: false, banReason: null },
      });
      if (error || !data) {
        setFeedback({
          severity: "error",
          message: getErrorDetail(error, "Failed to unban user."),
        });
        return;
      }
      replaceUser(data);
      setFeedback({
        severity: "success",
        message: `${data.username} has been unbanned.`,
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleConfirmBan = async () => {
    if (!banTarget?.id) return;
    setSubmittingBan(true);
    setFeedback(null);
    try {
      const { data, error } = await postAdminUsersSetBan({
        body: {
          userId: banTarget.id,
          isBanned: true,
          banReason: banReason.trim() || null,
        },
      });
      if (error || !data) {
        setFeedback({
          severity: "error",
          message: getErrorDetail(error, "Failed to ban user."),
        });
        return;
      }
      replaceUser(data);
      setBanTarget(null);
      setBanReason("");
      setFeedback({
        severity: "success",
        message: `${data.username} has been banned and logged out.`,
      });
    } finally {
      setSubmittingBan(false);
    }
  };

  const handleConfirmChangePassword = async () => {
    if (!passwordTarget?.id) return;
    setSubmittingPassword(true);
    setFeedback(null);
    try {
      const { error } = await postAdminUsersChangePassword({
        body: {
          userId: passwordTarget.id,
          newPassword: resetPasswordValue,
        },
      });
      if (error) {
        setFeedback({
          severity: "error",
          message: getErrorDetail(error, "Failed to change password."),
        });
        return;
      }
      const targetName = passwordTarget.username;
      setPasswordTarget(null);
      setResetPasswordValue("");
      setFeedback({
        severity: "success",
        message: `Password updated for ${targetName}. Existing sessions were invalidated.`,
      });
    } finally {
      setSubmittingPassword(false);
    }
  };

  const handleInvalidateTokens = async (user: UserDto) => {
    if (!user.id) return;
    setBusyUserId(user.id);
    setFeedback(null);
    try {
      const { error } = await postAdminUsersInvalidateTokens({
        body: { userId: user.id },
      });
      if (error) {
        setFeedback({
          severity: "error",
          message: getErrorDetail(error, "Failed to invalidate user sessions."),
        });
        return;
      }
      setFeedback({
        severity: "success",
        message: `Invalidated all active sessions for ${user.username}.`,
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?.id) return;
    setSubmittingDelete(true);
    setFeedback(null);
    try {
      const { error } = await deleteAdminUsersDeleteByUserId({
        path: { userId: deleteTarget.id },
      });
      if (error) {
        setFeedback({
          severity: "error",
          message: getErrorDetail(error, "Failed to delete user."),
        });
        return;
      }
      const deletedId = deleteTarget.id;
      const deletedName = deleteTarget.username;
      setUsers((prev) => prev.filter((u) => u.id !== deletedId));
      setDeleteTarget(null);
      setFeedback({
        severity: "success",
        message: `User ${deletedName} permanently deleted.`,
      });
    } finally {
      setSubmittingDelete(false);
    }
  };

  const handleCreateUser = async () => {
    setSubmittingCreate(true);
    setFeedback(null);
    try {
      const { data, error } = await postAdminUsersCreate({
        body: {
          username: newUsername,
          email: newEmail,
          password: newPassword,
          isActive: newIsActive,
          isOp: newIsOp,
        },
      });
      if (error || !data) {
        setFeedback({
          severity: "error",
          message: getErrorDetail(error, "Failed to create user."),
        });
        return;
      }
      setUsers((prev) => [data, ...prev]);
      setCreateOpen(false);
      setNewUsername("");
      setNewEmail("");
      setNewPassword("");
      setNewIsActive(true);
      setNewIsOp(false);
      setFeedback({
        severity: "success",
        message: `Created user ${data.username}.`,
      });
    } finally {
      setSubmittingCreate(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
        }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            Manage Users
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage accounts, toggle Operator privileges, reset passwords,
            disable or ban users.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => void loadUsers(search)}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={() => setCreateOpen(true)}
          >
            Create User
          </Button>
        </Stack>
      </Stack>

      <Stack
        direction="row"
        spacing={1}
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          void loadUsers(search);
        }}
      >
        <TextField
          size="small"
          fullWidth
          placeholder="Search by username or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
        <Button type="submit" variant="outlined">
          Search
        </Button>
      </Stack>

      {feedback && (
        <Alert severity={feedback.severity} onClose={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Joined</TableCell>
              <TableCell align="center">Active</TableCell>
              <TableCell align="center">Op</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            )}

            {!loading && users.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">
                    No users found.
                  </Typography>
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              users.map((user) => {
                const isSelf = Boolean(user.id && user.id === currentUserId);
                const isBusy = Boolean(user.id && busyUserId === user.id);

                return (
                  <TableRow key={user.id} hover>
                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={1.5}
                        sx={{ alignItems: "center" }}
                      >
                        <Avatar
                          src={user.id ? `${API_URL}/Avatar/${user.id}` : undefined}
                          alt={user.username ?? ""}
                          sx={{ width: 34, height: 34 }}
                        >
                          {(user.username ?? "?")[0]?.toUpperCase()}
                        </Avatar>
                        <Box>
                          <Stack
                            direction="row"
                            spacing={0.75}
                            sx={{ alignItems: "center" }}
                          >
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {user.username}
                            </Typography>
                            {isSelf && (
                              <Chip label="You" size="small" variant="outlined" />
                            )}
                          </Stack>
                          <Typography variant="caption" color="text.secondary">
                            {user.email}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={0.75}
                        sx={{ flexWrap: "wrap" }}
                      >
                        {user.isBanned ? (
                          <Tooltip
                            title={
                              user.banReason
                                ? `Reason: ${user.banReason}`
                                : "User is banned"
                            }
                          >
                            <Chip label="Banned" size="small" color="error" />
                          </Tooltip>
                        ) : user.isActive ? (
                          <Chip
                            label="Active"
                            size="small"
                            color="success"
                            variant="outlined"
                          />
                        ) : (
                          <Chip
                            label="Disabled"
                            size="small"
                            color="warning"
                            variant="outlined"
                          />
                        )}
                        {user.isOp && (
                          <Chip label="Op" size="small" color="secondary" />
                        )}
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {user.dateJoined
                          ? new Date(user.dateJoined).toLocaleDateString()
                          : "—"}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <Switch
                        size="small"
                        checked={Boolean(user.isActive)}
                        disabled={isSelf || isBusy}
                        onChange={() => void handleToggleActive(user)}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Switch
                        size="small"
                        color="secondary"
                        checked={Boolean(user.isOp)}
                        disabled={isSelf || isBusy}
                        onChange={() => void handleToggleOp(user)}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{ justifyContent: "flex-end" }}
                      >
                        <Tooltip title="Change Password">
                          <span>
                            <IconButton
                              size="small"
                              disabled={isBusy}
                              onClick={() => {
                                setPasswordTarget(user);
                                setResetPasswordValue("");
                              }}
                            >
                              <KeyIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>

                        {user.isBanned ? (
                          <Tooltip title="Unban User">
                            <span>
                              <IconButton
                                size="small"
                                color="success"
                                disabled={isBusy}
                                onClick={() => void handleUnban(user)}
                              >
                                <CheckCircleIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        ) : (
                          <Tooltip title="Ban User">
                            <span>
                              <IconButton
                                size="small"
                                color="warning"
                                disabled={isSelf || isBusy}
                                onClick={() => {
                                  setBanTarget(user);
                                  setBanReason("");
                                }}
                              >
                                <BlockIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        )}

                        <Tooltip title="Force Sign Out (Invalidate Tokens)">
                          <span>
                            <IconButton
                              size="small"
                              disabled={isBusy}
                              onClick={() => void handleInvalidateTokens(user)}
                            >
                              <LogoutIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>

                        <Tooltip title="Delete User">
                          <span>
                            <IconButton
                              size="small"
                              color="error"
                              disabled={isSelf || isBusy}
                              onClick={() => setDeleteTarget(user)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create User Dialog */}
      <Dialog
        open={createOpen}
        onClose={() => !submittingCreate && setCreateOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Create New User</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Username"
              size="small"
              fullWidth
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
            />
            <TextField
              label="Email"
              type="email"
              size="small"
              fullWidth
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
            <TextField
              label="Password"
              type="password"
              size="small"
              fullWidth
              helperText="Minimum 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Stack direction="row" spacing={2}>
              <FormControlLabel
                control={
                  <Switch
                    checked={newIsActive}
                    onChange={(e) => setNewIsActive(e.target.checked)}
                  />
                }
                label="Active"
              />
              <FormControlLabel
                control={
                  <Switch
                    color="secondary"
                    checked={newIsOp}
                    onChange={(e) => setNewIsOp(e.target.checked)}
                  />
                }
                label="Operator (Op)"
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setCreateOpen(false)}
            disabled={submittingCreate}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateUser}
            disabled={
              submittingCreate ||
              !newUsername.trim() ||
              !newEmail.trim() ||
              newPassword.length < 8
            }
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog
        open={Boolean(passwordTarget)}
        onClose={() => !submittingPassword && setPasswordTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>
          Change Password — {passwordTarget?.username}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Setting a new password will immediately invalidate all active
              sessions for this user.
            </Typography>
            <TextField
              label="New Password"
              type="password"
              size="small"
              fullWidth
              helperText="Minimum 8 characters"
              value={resetPasswordValue}
              onChange={(e) => setResetPasswordValue(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setPasswordTarget(null)}
            disabled={submittingPassword}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmChangePassword}
            disabled={submittingPassword || resetPasswordValue.length < 8}
          >
            Update Password
          </Button>
        </DialogActions>
      </Dialog>

      {/* Ban User Dialog */}
      <Dialog
        open={Boolean(banTarget)}
        onClose={() => !submittingBan && setBanTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Ban User — {banTarget?.username}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Banned users are logged out immediately and blocked from signing
              in until unbanned.
            </Typography>
            <TextField
              label="Ban Reason (optional)"
              size="small"
              fullWidth
              multiline
              minRows={2}
              value={banReason}
              onChange={(e) => setBanReason(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBanTarget(null)} disabled={submittingBan}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmBan}
            disabled={submittingBan}
          >
            Ban User
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete User Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !submittingDelete && setDeleteTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete User — {deleteTarget?.username}</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Are you sure you want to permanently delete{" "}
            <strong>{deleteTarget?.username}</strong> ({deleteTarget?.email})?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteTarget(null)}
            disabled={submittingDelete}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={submittingDelete}
          >
            Delete Permanently
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default ManageUsers;
