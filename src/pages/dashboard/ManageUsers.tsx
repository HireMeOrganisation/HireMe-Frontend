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
import { Trans, useTranslation } from "react-i18next";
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
import { config } from "../../config.ts";
import useUserStoreShallow from "../../stores/userState.ts";

const API_URL = config.apiUrl;

const getErrorDetail = (error: unknown, fallback: string): string => {
  if (error && typeof error === "object" && "detail" in error) {
    const detail = (error as ProblemDetails).detail;
    if (detail) return detail;
  }
  return fallback;
};

export const ManageUsers = () => {
  const { t, i18n } = useTranslation();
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

  const loadUsers = useCallback(
    async (searchQuery?: string) => {
      setLoading(true);
      try {
        const { data, error } = await getAdminUsersList({
          query: searchQuery?.trim()
            ? { search: searchQuery.trim() }
            : undefined,
        });

        if (error || !data) {
          setFeedback({
            severity: "error",
            message: t("users.feedback.loadFailed"),
          });
          return;
        }

        setUsers(data);
      } finally {
        setLoading(false);
      }
    },
    [t],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await getAdminUsersList();
      if (cancelled) return;

      if (error || !data) {
        setFeedback({
          severity: "error",
          message: i18n.t("users.feedback.loadFailed"),
        });
      } else {
        setUsers(data);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [i18n]);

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
          message: getErrorDetail(
            error,
            t("users.feedback.toggleActiveFailed"),
          ),
        });
        return;
      }
      replaceUser(data);
      setFeedback({
        severity: "success",
        message: t(
          data.isActive
            ? "users.feedback.activeEnabled"
            : "users.feedback.activeDisabled",
          { name: data.username },
        ),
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
          message: getErrorDetail(error, t("users.feedback.toggleOpFailed")),
        });
        return;
      }
      replaceUser(data);
      setFeedback({
        severity: "success",
        message: t(
          data.isOp ? "users.feedback.opGranted" : "users.feedback.opRevoked",
          { name: data.username },
        ),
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
          message: getErrorDetail(error, t("users.feedback.unbanFailed")),
        });
        return;
      }
      replaceUser(data);
      setFeedback({
        severity: "success",
        message: t("users.feedback.unbanned", { name: data.username }),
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
          message: getErrorDetail(error, t("users.feedback.banFailed")),
        });
        return;
      }
      replaceUser(data);
      setBanTarget(null);
      setBanReason("");
      setFeedback({
        severity: "success",
        message: t("users.feedback.banned", { name: data.username }),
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
          message: getErrorDetail(
            error,
            t("users.feedback.changePasswordFailed"),
          ),
        });
        return;
      }
      const targetName = passwordTarget.username;
      setPasswordTarget(null);
      setResetPasswordValue("");
      setFeedback({
        severity: "success",
        message: t("users.feedback.passwordUpdated", { name: targetName }),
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
          message: getErrorDetail(
            error,
            t("users.feedback.invalidateSessionsFailed"),
          ),
        });
        return;
      }
      setFeedback({
        severity: "success",
        message: t("users.feedback.sessionsInvalidated", {
          name: user.username,
        }),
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
          message: getErrorDetail(error, t("users.feedback.deleteFailed")),
        });
        return;
      }
      const deletedId = deleteTarget.id;
      const deletedName = deleteTarget.username;
      setUsers((prev) => prev.filter((u) => u.id !== deletedId));
      setDeleteTarget(null);
      setFeedback({
        severity: "success",
        message: t("users.feedback.deleted", { name: deletedName }),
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
          message: getErrorDetail(error, t("users.feedback.createFailed")),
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
        message: t("users.feedback.created", { name: data.username }),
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
            {t("users.title")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t("users.subtitle")}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => void loadUsers(search)}
            disabled={loading}
          >
            {t("common.actions.refresh")}
          </Button>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={() => setCreateOpen(true)}
          >
            {t("users.actions.create")}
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
          placeholder={t("users.searchPlaceholder")}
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
          {t("common.actions.search")}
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
              <TableCell>{t("users.table.user")}</TableCell>
              <TableCell>{t("users.table.status")}</TableCell>
              <TableCell>{t("users.table.joined")}</TableCell>
              <TableCell align="center">{t("users.table.active")}</TableCell>
              <TableCell align="center">{t("users.table.op")}</TableCell>
              <TableCell align="right">{t("users.table.actions")}</TableCell>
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
                    {t("users.empty")}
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
                          src={
                            user.id ? `${API_URL}/Avatar/${user.id}` : undefined
                          }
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
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600 }}
                            >
                              {user.username}
                            </Typography>
                            {isSelf && (
                              <Chip
                                label={t("users.self")}
                                size="small"
                                variant="outlined"
                              />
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
                                ? t("users.banReason", {
                                    reason: user.banReason,
                                  })
                                : t("users.bannedTooltip")
                            }
                          >
                            <Chip
                              label={t("users.status.banned")}
                              size="small"
                              color="error"
                            />
                          </Tooltip>
                        ) : user.isActive ? (
                          <Chip
                            label={t("users.status.active")}
                            size="small"
                            color="success"
                            variant="outlined"
                          />
                        ) : (
                          <Chip
                            label={t("users.status.disabled")}
                            size="small"
                            color="warning"
                            variant="outlined"
                          />
                        )}
                        {user.isOp && (
                          <Chip
                            label={t("common.roles.op")}
                            size="small"
                            color="secondary"
                          />
                        )}
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {user.dateJoined
                          ? new Intl.DateTimeFormat(i18n.language).format(
                              new Date(user.dateJoined),
                            )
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
                        <Tooltip title={t("users.actions.changePassword")}>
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
                          <Tooltip title={t("users.actions.unban")}>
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
                          <Tooltip title={t("users.actions.ban")}>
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

                        <Tooltip title={t("users.actions.forceSignOut")}>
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

                        <Tooltip title={t("users.actions.deleteUser")}>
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
        <DialogTitle>{t("users.createDialog.title")}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label={t("users.fields.username")}
              size="small"
              fullWidth
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
            />
            <TextField
              label={t("users.fields.email")}
              type="email"
              size="small"
              fullWidth
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
            <TextField
              label={t("users.fields.password")}
              type="password"
              size="small"
              fullWidth
              helperText={t("users.fields.passwordHelper")}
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
                label={t("users.fields.active")}
              />
              <FormControlLabel
                control={
                  <Switch
                    color="secondary"
                    checked={newIsOp}
                    onChange={(e) => setNewIsOp(e.target.checked)}
                  />
                }
                label={t("users.fields.operator")}
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setCreateOpen(false)}
            disabled={submittingCreate}
          >
            {t("common.actions.cancel")}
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
            {t("common.actions.create")}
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
          {t("users.passwordDialog.title", {
            name: passwordTarget?.username,
          })}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {t("users.passwordDialog.description")}
            </Typography>
            <TextField
              label={t("users.passwordDialog.newPassword")}
              type="password"
              size="small"
              fullWidth
              helperText={t("users.fields.passwordHelper")}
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
            {t("common.actions.cancel")}
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmChangePassword}
            disabled={submittingPassword || resetPasswordValue.length < 8}
          >
            {t("users.passwordDialog.submit")}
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
        <DialogTitle>
          {t("users.banDialog.title", { name: banTarget?.username })}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {t("users.banDialog.description")}
            </Typography>
            <TextField
              label={t("users.banDialog.reason")}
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
            {t("common.actions.cancel")}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmBan}
            disabled={submittingBan}
          >
            {t("users.banDialog.submit")}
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
        <DialogTitle>
          {t("users.deleteDialog.title", { name: deleteTarget?.username })}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            <Trans
              i18nKey="users.deleteDialog.message"
              values={{
                name: deleteTarget?.username,
                email: deleteTarget?.email,
              }}
              components={{ strong: <strong /> }}
            />
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteTarget(null)}
            disabled={submittingDelete}
          >
            {t("common.actions.cancel")}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={submittingDelete}
          >
            {t("users.deleteDialog.submit")}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default ManageUsers;
