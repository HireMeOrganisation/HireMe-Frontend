import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Stack,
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
import DeleteIcon from "@mui/icons-material/Delete";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import {
  deleteSpacesBySpaceIdAccessByTargetUserId,
  getSpacesBySpaceIdAccess,
  postSpacesBySpaceIdAccessAddMod,
  type ProblemDetails,
  type SpaceAccessDto,
} from "../../api";
import { config } from "../../config.ts";

const API_URL = config.apiUrl;

const ROLE_LABEL_KEYS = {
  Owner: "common.roles.owner",
  Mod: "common.roles.mod",
  Op: "common.roles.op",
  User: "common.roles.user",
  Moderator: "common.roles.moderator",
} as const;

const isKnownRole = (role: string): role is keyof typeof ROLE_LABEL_KEYS =>
  role in ROLE_LABEL_KEYS;

export const SpaceAccess = () => {
  const { spaceId } = useParams();
  const { t, i18n } = useTranslation();

  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [access, setAccess] = useState<SpaceAccessDto | null>(null);

  const [usernameOrEmail, setUsernameOrEmail] = useState<string>("");
  const [submittingAdd, setSubmittingAdd] = useState<boolean>(false);
  const [removingUserId, setRemovingUserId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!spaceId) return;
    let cancelled = false;
    (async () => {
      const { data, error } = await getSpacesBySpaceIdAccess({
        path: { spaceId },
      });
      if (cancelled) return;

      if (error || !data) {
        setLoadError(
          (error as ProblemDetails)?.detail ?? i18n.t("spaceAccess.loadError"),
        );
        setLoading(false);
        return;
      }

      setAccess(data);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [spaceId, i18n]);

  const handleAddMod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spaceId || !usernameOrEmail.trim()) return;

    setSubmittingAdd(true);
    setFeedback(null);
    try {
      const { data, error } = await postSpacesBySpaceIdAccessAddMod({
        path: { spaceId },
        body: { usernameOrEmail: usernameOrEmail.trim() },
      });

      if (error || !data) {
        setFeedback({
          severity: "error",
          message:
            (error as ProblemDetails)?.detail ?? t("spaceAccess.grantError"),
        });
        return;
      }

      setAccess(data);
      setUsernameOrEmail("");
      setFeedback({
        severity: "success",
        message: t("spaceAccess.grantSuccess"),
      });
    } finally {
      setSubmittingAdd(false);
    }
  };

  const handleRemoveMod = async (
    targetUserId: string,
    username?: string | null,
  ) => {
    if (!spaceId) return;
    setRemovingUserId(targetUserId);
    setFeedback(null);
    try {
      const { data, error } = await deleteSpacesBySpaceIdAccessByTargetUserId({
        path: { spaceId, targetUserId },
      });

      if (error || !data) {
        setFeedback({
          severity: "error",
          message:
            (error as ProblemDetails)?.detail ?? t("spaceAccess.revokeError"),
        });
        return;
      }

      setAccess(data);
      setFeedback({
        severity: "success",
        message: t("spaceAccess.revokeSuccess", {
          username: username ?? t("spaceAccess.userFallback"),
        }),
      });
    } finally {
      setRemovingUserId(null);
    }
  };

  if (loading) {
    return (
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ py: 6, justifyContent: "center", alignItems: "center" }}
      >
        <CircularProgress size={24} />
        <Typography color="text.secondary">
          {t("spaceAccess.loading")}
        </Typography>
      </Stack>
    );
  }

  if (loadError || !access) {
    return (
      <Alert severity="error">
        {loadError ?? t("spaceAccess.unavailable")}
      </Alert>
    );
  }

  const mods = access.mods ?? [];

  return (
    <Stack spacing={2.5} sx={{ maxWidth: 820 }}>
      <Box>
        <Typography variant="h4" component="h1">
          {t("spaceAccess.title", { name: access.spaceName ?? "" })}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t("spaceAccess.subtitle")}
        </Typography>
      </Box>

      {!access.canManageAccess && (
        <Alert severity="info">{t("spaceAccess.moderatorNotice")}</Alert>
      )}

      {feedback && (
        <Alert severity={feedback.severity} onClose={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      {/* Owner Card */}
      <Card variant="outlined">
        <CardContent>
          <Stack spacing={1.5}>
            <Typography variant="subtitle2" color="text.secondary">
              {t("spaceAccess.ownerSection")}
            </Typography>
            <Stack
              direction="row"
              spacing={1.5}
              sx={{ justifyContent: "space-between", alignItems: "center" }}
            >
              <Stack
                direction="row"
                spacing={1.5}
                sx={{ alignItems: "center" }}
              >
                <Avatar
                  src={
                    access.owner?.userId
                      ? `${API_URL}/Avatar/${access.owner.userId}`
                      : undefined
                  }
                  alt={access.owner?.username ?? ""}
                >
                  {(access.owner?.username ?? "?")[0]?.toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {access.owner?.username}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {access.owner?.email}
                  </Typography>
                </Box>
              </Stack>
              <Chip
                label={t("common.roles.owner")}
                color="primary"
                size="small"
              />
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Grant Access Form (Owner / Op only) */}
      {access.canManageAccess && (
        <Card variant="outlined">
          <CardContent>
            <Stack spacing={1.5} component="form" onSubmit={handleAddMod}>
              <Typography variant="h6">
                {t("spaceAccess.grantTitle")}
              </Typography>
              <Divider />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                <TextField
                  size="small"
                  fullWidth
                  label={t("spaceAccess.grantLabel")}
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  placeholder={t("spaceAccess.grantPlaceholder")}
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={submittingAdd || !usernameOrEmail.trim()}
                  startIcon={
                    submittingAdd ? (
                      <CircularProgress size={16} />
                    ) : (
                      <PersonAddIcon />
                    )
                  }
                  sx={{ whiteSpace: "nowrap" }}
                >
                  {t("spaceAccess.addMod")}
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Moderators List */}
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t("spaceAccess.columns.moderator")}</TableCell>
              <TableCell>{t("spaceAccess.columns.role")}</TableCell>
              <TableCell>{t("spaceAccess.columns.added")}</TableCell>
              {access.canManageAccess && (
                <TableCell align="right">
                  {t("spaceAccess.columns.actions")}
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {mods.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={access.canManageAccess ? 4 : 3}
                  align="center"
                  sx={{ py: 3 }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {t("spaceAccess.empty")}
                  </Typography>
                </TableCell>
              </TableRow>
            )}

            {mods.map((mod) => (
              <TableRow key={mod.userId} hover>
                <TableCell>
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: "center" }}
                  >
                    <Avatar
                      src={
                        mod.userId
                          ? `${API_URL}/Avatar/${mod.userId}`
                          : undefined
                      }
                      alt={mod.username ?? ""}
                      sx={{ width: 32, height: 32 }}
                    >
                      {(mod.username ?? "?")[0]?.toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {mod.username}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {mod.email}
                      </Typography>
                    </Box>
                  </Stack>
                </TableCell>
                <TableCell>
                  <Chip
                    label={
                      mod.role && isKnownRole(mod.role)
                        ? t(ROLE_LABEL_KEYS[mod.role])
                        : (mod.role ?? t("common.roles.mod"))
                    }
                    color="info"
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="caption" color="text.secondary">
                    {mod.addedAt
                      ? new Intl.DateTimeFormat(i18n.language).format(
                          new Date(mod.addedAt),
                        )
                      : "—"}
                  </Typography>
                </TableCell>
                {access.canManageAccess && (
                  <TableCell align="right">
                    <Tooltip title={t("spaceAccess.revokeTooltip")}>
                      <span>
                        <IconButton
                          size="small"
                          color="error"
                          disabled={removingUserId === mod.userId}
                          onClick={() =>
                            mod.userId &&
                            void handleRemoveMod(mod.userId, mod.username)
                          }
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
};

export default SpaceAccess;
