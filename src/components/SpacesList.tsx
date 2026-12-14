import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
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
import AddCircleIcon from "@mui/icons-material/AddCircle";
import DeleteIcon from "@mui/icons-material/Delete";
import MailIcon from "@mui/icons-material/Mail";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import SecurityIcon from "@mui/icons-material/Security";
import StorageIcon from "@mui/icons-material/Storage";
import WorkHistoryIcon from "@mui/icons-material/WorkHistory";
import { useEffect, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import {
  deleteSpacesBySpaceId,
  getSpacesAll,
  getSpacesMy,
  type ProblemDetails,
  type SpaceAccessLevel,
  type SpaceSummaryDto,
} from "../api";

interface SpacesListProps {
  mode: "my" | "all";
  title: string;
  subtitle: string;
}

const getRoleChipProps = (
  role?: SpaceAccessLevel,
): {
  labelKey:
    | "common.roles.owner"
    | "common.roles.mod"
    | "spaces.list.roles.opAccess"
    | "spaces.list.roles.member";
  color: "primary" | "secondary" | "info" | "default";
} => {
  switch (role) {
    case "Owner":
      return { labelKey: "common.roles.owner", color: "primary" };
    case "Op":
      return { labelKey: "spaces.list.roles.opAccess", color: "secondary" };
    case "Mod":
      return { labelKey: "common.roles.mod", color: "info" };
    default:
      return { labelKey: "spaces.list.roles.member", color: "default" };
  }
};

export const SpacesList = ({ mode, title, subtitle }: SpacesListProps) => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [spaces, setSpaces] = useState<SpaceSummaryDto[]>([]);
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<SpaceSummaryDto | null>(
    null,
  );
  const [deleting, setDeleting] = useState<boolean>(false);

  const fetchSpaces = async (searchTerm?: string) => {
    setLoading(true);
    setFeedback(null);
    const fetcher = mode === "all" ? getSpacesAll : getSpacesMy;
    const { data, error } = await fetcher({
      query: searchTerm?.trim() ? { search: searchTerm.trim() } : undefined,
    });

    if (error || !data) {
      setFeedback({
        severity: "error",
        message: t("spaces.list.loadError"),
      });
      setLoading(false);
      return;
    }

    setSpaces(data);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const fetcher = mode === "all" ? getSpacesAll : getSpacesMy;
      const { data, error } = await fetcher();
      if (cancelled) return;

      if (error || !data) {
        setFeedback({
          severity: "error",
          message: i18n.t("spaces.list.loadError"),
        });
      } else {
        setSpaces(data);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [mode, i18n]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget?.id) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const { error } = await deleteSpacesBySpaceId({
        path: { spaceId: deleteTarget.id },
      });
      if (error) {
        const detail =
          (error as ProblemDetails)?.detail ?? t("spaces.list.deleteError");
        setFeedback({ severity: "error", message: detail });
        return;
      }

      const removedId = deleteTarget.id;
      const removedName = deleteTarget.name;
      setSpaces((prev) => prev.filter((s) => s.id !== removedId));
      setDeleteTarget(null);
      setFeedback({
        severity: "success",
        message: t("spaces.list.deleted", { name: removedName ?? "" }),
      });
    } finally {
      setDeleting(false);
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
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            disabled={loading}
            onClick={() => void fetchSpaces(search)}
          >
            {t("common.actions.refresh")}
          </Button>
          <Button
            variant="contained"
            startIcon={<AddCircleIcon />}
            onClick={() => navigate("/dashboard/spaces/new")}
          >
            {t("spaces.list.createSpace")}
          </Button>
        </Stack>
      </Stack>

      <Stack
        direction="row"
        spacing={1}
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          void fetchSpaces(search);
        }}
      >
        <TextField
          size="small"
          fullWidth
          placeholder={t("spaces.list.searchPlaceholder")}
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
              <TableCell>{t("spaces.list.columns.spaceProfile")}</TableCell>
              <TableCell>{t("spaces.list.columns.contactEmail")}</TableCell>
              <TableCell>{t("common.roles.owner")}</TableCell>
              <TableCell>{t("spaces.list.columns.access")}</TableCell>
              <TableCell>{t("spaces.list.columns.updated")}</TableCell>
              <TableCell align="right">
                {t("spaces.list.columns.actions")}
              </TableCell>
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

            {!loading && spaces.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                  <Stack spacing={1.25} sx={{ alignItems: "center" }}>
                    <Typography variant="body1" color="text.secondary">
                      {mode === "my"
                        ? t("spaces.list.empty.mine")
                        : t("spaces.list.empty.search")}
                    </Typography>
                    {mode === "my" && (
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<AddCircleIcon />}
                        onClick={() => navigate("/dashboard/spaces/new")}
                      >
                        {t("dashboard.createNewSpace")}
                      </Button>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              spaces.map((space) => {
                const roleChip = getRoleChipProps(space.currentUserRole);
                return (
                  <TableRow
                    key={space.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() =>
                      navigate(`/dashboard/space/${space.id}/cv-tracker`)
                    }
                  >
                    <TableCell>
                      <Stack spacing={0.25}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {space.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {space.fullName}
                          {space.description ? ` · ${space.description}` : ""}
                        </Typography>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {space.contactEmail || "—"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Stack spacing={0.25}>
                        <Typography variant="body2">
                          {space.ownerUsername}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {t("spaces.list.modsCount", {
                            count: space.modCount ?? 0,
                          })}
                        </Typography>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        color={roleChip.color}
                        label={t(roleChip.labelKey)}
                      />
                    </TableCell>

                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {space.updatedAt
                          ? new Intl.DateTimeFormat(i18n.language).format(
                              new Date(space.updatedAt),
                            )
                          : "—"}
                      </Typography>
                    </TableCell>

                    <TableCell
                      align="right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{
                          justifyContent: "flex-end",
                          alignItems: "center",
                        }}
                      >
                        <Tooltip title={t("dashboard.cvTracker")}>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() =>
                              navigate(
                                `/dashboard/space/${space.id}/cv-tracker`,
                              )
                            }
                          >
                            <WorkHistoryIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t("spaces.list.tooltips.profileData")}>
                          <IconButton
                            size="small"
                            onClick={() =>
                              navigate(`/dashboard/space/${space.id}/data`)
                            }
                          >
                            <StorageIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t("dashboard.mailbox")}>
                          <IconButton
                            size="small"
                            onClick={() =>
                              navigate(`/dashboard/space/${space.id}/mailbox`)
                            }
                          >
                            <MailIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t("spaces.list.tooltips.spaceAccess")}>
                          <IconButton
                            size="small"
                            onClick={() =>
                              navigate(`/dashboard/space/${space.id}/access`)
                            }
                          >
                            <SecurityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {space.canDelete && (
                          <Tooltip
                            title={t("spaces.list.tooltips.deleteSpace")}
                          >
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => setDeleteTarget(space)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>
          {t("spaces.list.deleteDialog.title", {
            name: deleteTarget?.name ?? "",
          })}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            <Trans
              i18nKey="spaces.list.deleteDialog.body"
              values={{ name: deleteTarget?.name ?? "" }}
              components={{ strong: <strong /> }}
            />
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>
            {t("common.actions.cancel")}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={deleting}
          >
            {t("spaces.list.deleteDialog.confirm")}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default SpacesList;
