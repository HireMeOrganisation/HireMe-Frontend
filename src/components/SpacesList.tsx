import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import DeleteIcon from "@mui/icons-material/Delete";
import MailIcon from "@mui/icons-material/Mail";
import PersonIcon from "@mui/icons-material/Person";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import SecurityIcon from "@mui/icons-material/Security";
import StorageIcon from "@mui/icons-material/Storage";
import WorkHistoryIcon from "@mui/icons-material/WorkHistory";
import { useEffect, useState } from "react";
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
): { label: string; color: "primary" | "secondary" | "info" | "default" } => {
  switch (role) {
    case "Owner":
      return { label: "Owner", color: "primary" };
    case "Op":
      return { label: "Op Access", color: "secondary" };
    case "Mod":
      return { label: "Mod", color: "info" };
    default:
      return { label: "Member", color: "default" };
  }
};

export const SpacesList = ({ mode, title, subtitle }: SpacesListProps) => {
  const navigate = useNavigate();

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
        message: "Failed to load spaces.",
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
          message: "Failed to load spaces.",
        });
      } else {
        setSpaces(data);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [mode]);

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
          (error as ProblemDetails)?.detail ?? "Failed to delete space.";
        setFeedback({ severity: "error", message: detail });
        return;
      }

      const removedId = deleteTarget.id;
      const removedName = deleteTarget.name;
      setSpaces((prev) => prev.filter((s) => s.id !== removedId));
      setDeleteTarget(null);
      setFeedback({
        severity: "success",
        message: `Space "${removedName}" deleted.`,
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Stack spacing={2.5}>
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
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<AddCircleIcon />}
            onClick={() => navigate("/dashboard/spaces/new")}
          >
            Create Space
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
          placeholder="Search by space name, person name, contact email, or owner..."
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

      {loading && (
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ py: 6, justifyContent: "center", alignItems: "center" }}
        >
          <CircularProgress size={24} />
          <Typography color="text.secondary">Loading spaces...</Typography>
        </Stack>
      )}

      {!loading && spaces.length === 0 && (
        <Card variant="outlined">
          <CardContent>
            <Stack
              spacing={1.5}
              sx={{ py: 4, alignItems: "center", textAlign: "center" }}
            >
              <Typography variant="h6">No spaces found</Typography>
              <Typography variant="body2" color="text.secondary">
                {mode === "my"
                  ? "Create your first space (person profile) to start tracking applications and generating tailored CVs."
                  : "No spaces exist in the system matching your query."}
              </Typography>
              {mode === "my" && (
                <Button
                  variant="contained"
                  startIcon={<AddCircleIcon />}
                  onClick={() => navigate("/dashboard/spaces/new")}
                >
                  Create New Space
                </Button>
              )}
            </Stack>
          </CardContent>
        </Card>
      )}

      {!loading && spaces.length > 0 && (
        <Grid container spacing={2}>
          {spaces.map((space) => {
            const roleChip = getRoleChipProps(space.currentUserRole);
            return (
              <Grid key={space.id} size={{ xs: 12, md: 6, xl: 4 }}>
                <Card
                  variant="outlined"
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <CardContent sx={{ flex: 1 }}>
                    <Stack spacing={1.25}>
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                        }}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="h6" noWrap>
                            {space.name}
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            noWrap
                          >
                            {space.fullName}
                          </Typography>
                        </Box>
                        <Chip
                          size="small"
                          color={roleChip.color}
                          label={roleChip.label}
                        />
                      </Stack>

                      {space.description && (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {space.description}
                        </Typography>
                      )}

                      <Divider />

                      <Stack spacing={0.5}>
                        <Stack
                          direction="row"
                          spacing={0.75}
                          sx={{ alignItems: "center" }}
                        >
                          <PersonIcon fontSize="small" color="action" />
                          <Typography variant="caption" color="text.secondary">
                            Owner: <strong>{space.ownerUsername}</strong> ·{" "}
                            {space.modCount ?? 0} mod
                            {(space.modCount ?? 0) === 1 ? "" : "s"}
                          </Typography>
                        </Stack>
                        {space.contactEmail && (
                          <Stack
                            direction="row"
                            spacing={0.75}
                            sx={{ alignItems: "center" }}
                          >
                            <MailIcon fontSize="small" color="action" />
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              noWrap
                            >
                              {space.contactEmail}
                            </Typography>
                          </Stack>
                        )}
                      </Stack>
                    </Stack>
                  </CardContent>

                  <Divider />

                  <CardActions
                    sx={{
                      justifyContent: "space-between",
                      px: 1.5,
                      py: 1,
                    }}
                  >
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<WorkHistoryIcon />}
                      onClick={() =>
                        navigate(`/dashboard/space/${space.id}/cv-tracker`)
                      }
                    >
                      Open
                    </Button>

                    <Stack direction="row" spacing={0.25}>
                      <Tooltip title="Profile Data">
                        <IconButton
                          size="small"
                          onClick={() =>
                            navigate(`/dashboard/space/${space.id}/data`)
                          }
                        >
                          <StorageIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Mailbox">
                        <IconButton
                          size="small"
                          onClick={() =>
                            navigate(`/dashboard/space/${space.id}/mailbox`)
                          }
                        >
                          <MailIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Space Access">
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
                        <Tooltip title="Delete Space">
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
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete Space — {deleteTarget?.name}</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Are you sure you want to permanently delete{" "}
            <strong>{deleteTarget?.name}</strong>? All profile data, tracked
            applications, generated CVs, and mailbox messages in this space will
            be removed.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={deleting}
          >
            Delete Space
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default SpacesList;
