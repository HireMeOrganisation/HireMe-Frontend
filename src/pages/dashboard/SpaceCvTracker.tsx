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
  Divider,
  Drawer,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  Link,
  MenuItem,
  Paper,
  Select,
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
import AddIcon from "@mui/icons-material/Add";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import {
  deleteSpacesBySpaceIdCvTrackerByApplicationId,
  getSpacesBySpaceIdCvTracker,
  patchSpacesBySpaceIdCvTrackerByApplicationIdStatus,
  postSpacesBySpaceIdCvTracker,
  putSpacesBySpaceIdCvTrackerByApplicationId,
  type AiExtractListingResponse,
  type CvApplicationDto,
  type CvApplicationStatus,
  type ProblemDetails,
} from "../../api";
import { client } from "../../api/client.gen";
import useSpaceStoreShallow from "../../stores/spaceState.ts";
import GeneratedCvPanel from "../../components/GeneratedCvPanel.tsx";
import ListingImportDialog from "../../components/ListingImportDialog.tsx";

const ALL_STATUSES: CvApplicationStatus[] = [
  "Draft",
  "Ready",
  "Applied",
  "Interviewing",
  "Offer",
  "Rejected",
  "Ghosted",
  "Archived",
];

const STATUS_COLORS: Record<
  CvApplicationStatus,
  "default" | "primary" | "secondary" | "info" | "success" | "warning" | "error"
> = {
  Draft: "default",
  Ready: "info",
  Applied: "primary",
  Interviewing: "secondary",
  Offer: "success",
  Rejected: "error",
  Ghosted: "warning",
  Archived: "default",
};

interface ApplicationFormState {
  employerName: string;
  jobTitle: string;
  jobUrl: string;
  location: string;
  salaryRange: string;
  contactPerson: string;
  contactEmail: string;
  jobDescription: string;
  employerNotes: string;
  status: CvApplicationStatus;
}

const emptyForm = (): ApplicationFormState => ({
  employerName: "",
  jobTitle: "",
  jobUrl: "",
  location: "",
  salaryRange: "",
  contactPerson: "",
  contactEmail: "",
  jobDescription: "",
  employerNotes: "",
  status: "Draft",
});

const formFromApplication = (app: CvApplicationDto): ApplicationFormState => ({
  employerName: app.employerName ?? "",
  jobTitle: app.jobTitle ?? "",
  jobUrl: app.jobUrl ?? "",
  location: app.location ?? "",
  salaryRange: app.salaryRange ?? "",
  contactPerson: app.contactPerson ?? "",
  contactEmail: app.contactEmail ?? "",
  jobDescription: app.jobDescription ?? "",
  employerNotes: app.employerNotes ?? "",
  status: app.status ?? "Draft",
});

export const SpaceCvTracker = () => {
  const { spaceId } = useParams();
  const [currentSpace] = useSpaceStoreShallow((state) => [state.currentSpace]);

  const [applications, setApplications] = useState<CvApplicationDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<CvApplicationStatus | "All">(
    "All",
  );
  const [search, setSearch] = useState<string>("");
  const [feedback, setFeedback] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);

  // Selected application for right-hand detail drawer
  const [selectedApp, setSelectedApp] = useState<CvApplicationDto | null>(null);

  // Add / Edit dialog
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingApp, setEditingApp] = useState<CvApplicationDto | null>(null);
  const [form, setForm] = useState<ApplicationFormState>(emptyForm());
  const [savingForm, setSavingForm] = useState<boolean>(false);
  const [fillingFromUrl, setFillingFromUrl] = useState<boolean>(false);
  const [formExtractNotice, setFormExtractNotice] = useState<{
    severity: "info" | "warning" | "error";
    message: string;
    warnings?: string[];
  } | null>(null);

  // AI Listing Import / Scaffold dialog
  const [importOpen, setImportOpen] = useState<boolean>(false);
  const [importKey, setImportKey] = useState<number>(0);
  const [importTarget, setImportTarget] = useState<"create" | "form">("create");

  // Delete confirmation dialog
  const [deleteTarget, setDeleteTarget] = useState<CvApplicationDto | null>(
    null,
  );
  const [deleting, setDeleting] = useState<boolean>(false);

  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const fetchApplications = async () => {
    if (!spaceId) return;
    setLoading(true);
    setFeedback(null);
    const { data, error } = await getSpacesBySpaceIdCvTracker({
      path: { spaceId },
    });

    if (error || !data) {
      setFeedback({
        severity: "error",
        message:
          (error as ProblemDetails)?.detail ?? "Failed to load applications.",
      });
      setLoading(false);
      return;
    }

    setApplications(data);
    setSelectedApp((prev) =>
      prev ? (data.find((a) => a.id === prev.id) ?? null) : null,
    );
    setLoading(false);
  };

  useEffect(() => {
    if (!spaceId) return;
    let cancelled = false;
    (async () => {
      const { data, error } = await getSpacesBySpaceIdCvTracker({
        path: { spaceId },
      });
      if (cancelled) return;

      if (error || !data) {
        setFeedback({
          severity: "error",
          message:
            (error as ProblemDetails)?.detail ?? "Failed to load applications.",
        });
      } else {
        setApplications(data);
        setSelectedApp(null);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [spaceId]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { All: applications.length };
    for (const s of ALL_STATUSES) counts[s] = 0;
    for (const app of applications) {
      const st = app.status ?? "Draft";
      counts[st] = (counts[st] ?? 0) + 1;
    }
    return counts;
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      if (statusFilter !== "All" && app.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (app.employerName ?? "").toLowerCase().includes(q) ||
        (app.jobTitle ?? "").toLowerCase().includes(q) ||
        (app.location ?? "").toLowerCase().includes(q) ||
        (app.employerNotes ?? "").toLowerCase().includes(q)
      );
    });
  }, [applications, statusFilter, search]);

  const openCreateDialog = () => {
    setEditingApp(null);
    setForm(emptyForm());
    setFormExtractNotice(null);
    setFormOpen(true);
  };

  const openEditDialog = (app: CvApplicationDto) => {
    setEditingApp(app);
    setForm(formFromApplication(app));
    setFormExtractNotice(null);
    setFormOpen(true);
  };

  const openImportDialog = (target: "create" | "form") => {
    setImportTarget(target);
    setImportKey((k) => k + 1);
    setImportOpen(true);
  };

  const applyExtractedListing = (
    result: AiExtractListingResponse,
    target: "create" | "form",
  ) => {
    const warnings = result.warnings ?? [];
    const viaLabel = result.scrapeMethod ? ` via ${result.scrapeMethod}` : "";
    const notice = {
      severity: warnings.length > 0 ? ("warning" as const) : ("info" as const),
      message: `Scaffolded listing using ${result.modelUsed ?? "AI"}${viaLabel}. Review the fields below before saving.`,
      warnings,
    };

    if (target === "create") {
      setEditingApp(null);
      setForm({
        employerName: result.employerName ?? "",
        jobTitle: result.jobTitle ?? "",
        jobUrl: result.jobUrl ?? "",
        location: result.location ?? "",
        salaryRange: result.salaryRange ?? "",
        contactPerson: result.contactPerson ?? "",
        contactEmail: result.contactEmail ?? "",
        jobDescription: result.jobDescription ?? "",
        employerNotes: result.employerNotes ?? "",
        status: "Draft",
      });
      setFormExtractNotice(notice);
      setFormOpen(true);
    } else {
      setForm((prev) => ({
        ...prev,
        employerName: result.employerName || prev.employerName,
        jobTitle: result.jobTitle || prev.jobTitle,
        jobUrl: result.jobUrl || prev.jobUrl,
        location: result.location || prev.location,
        salaryRange: result.salaryRange || prev.salaryRange,
        contactPerson: result.contactPerson || prev.contactPerson,
        contactEmail: result.contactEmail || prev.contactEmail,
        jobDescription: result.jobDescription || prev.jobDescription,
        employerNotes: result.employerNotes || prev.employerNotes,
      }));
      setFormExtractNotice(notice);
    }
  };

  const handleFillFromUrl = async () => {
    if (!spaceId || !form.jobUrl.trim() || fillingFromUrl) return;
    setFillingFromUrl(true);
    setFormExtractNotice(null);
    try {
      const formData = new FormData();
      formData.append("url", form.jobUrl.trim());
      formData.append("modelSlot", "Heavy");

      const response = await client.instance.post<AiExtractListingResponse>(
        `/Spaces/${spaceId}/CvTracker/AiExtractListing`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      applyExtractedListing(response.data, "form");
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: ProblemDetails } })?.response?.data
          ?.detail ??
        "Could not extract listing details from that URL. Try 'Import from Screenshot / URL' instead.";
      setFormExtractNotice({
        severity: "error",
        message: detail,
      });
    } finally {
      setFillingFromUrl(false);
    }
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spaceId) return;

    setSavingForm(true);
    setFeedback(null);
    try {
      if (editingApp?.id) {
        const { data, error } =
          await putSpacesBySpaceIdCvTrackerByApplicationId({
            path: { spaceId, applicationId: editingApp.id },
            body: {
              employerName: form.employerName,
              jobTitle: form.jobTitle,
              jobUrl: form.jobUrl || null,
              location: form.location || null,
              salaryRange: form.salaryRange || null,
              contactPerson: form.contactPerson || null,
              contactEmail: form.contactEmail || null,
              jobDescription: form.jobDescription,
              employerNotes: form.employerNotes,
              status: form.status,
              appliedAt: editingApp.appliedAt ?? null,
            },
          });

        if (error || !data) {
          setFeedback({
            severity: "error",
            message:
              (error as ProblemDetails)?.detail ??
              "Failed to update application.",
          });
          return;
        }

        setApplications((prev) =>
          prev.map((a) => (a.id === data.id ? data : a)),
        );
        if (selectedApp?.id === data.id) setSelectedApp(data);
        setFormOpen(false);
        setFeedback({
          severity: "success",
          message: `Updated ${data.employerName} — ${data.jobTitle}.`,
        });
      } else {
        const { data, error } = await postSpacesBySpaceIdCvTracker({
          path: { spaceId },
          body: {
            employerName: form.employerName,
            jobTitle: form.jobTitle,
            jobUrl: form.jobUrl || null,
            location: form.location || null,
            salaryRange: form.salaryRange || null,
            contactPerson: form.contactPerson || null,
            contactEmail: form.contactEmail || null,
            jobDescription: form.jobDescription,
            employerNotes: form.employerNotes,
            status: form.status,
            appliedAt: null,
          },
        });

        if (error || !data) {
          setFeedback({
            severity: "error",
            message:
              (error as ProblemDetails)?.detail ??
              "Failed to create application.",
          });
          return;
        }

        setApplications((prev) => [data, ...prev]);
        setSelectedApp(data);
        setFormOpen(false);
        setFeedback({
          severity: "success",
          message: `Added ${data.employerName} — ${data.jobTitle}.`,
        });
      }
    } finally {
      setSavingForm(false);
    }
  };

  const handleQuickStatusChange = async (
    app: CvApplicationDto,
    nextStatus: CvApplicationStatus,
  ) => {
    if (!spaceId || !app.id || app.status === nextStatus) return;
    setUpdatingStatusId(app.id);
    setFeedback(null);
    try {
      const { data, error } =
        await patchSpacesBySpaceIdCvTrackerByApplicationIdStatus({
          path: { spaceId, applicationId: app.id },
          body: { status: nextStatus },
        });

      if (error || !data) {
        setFeedback({
          severity: "error",
          message:
            (error as ProblemDetails)?.detail ?? "Failed to update status.",
        });
        return;
      }

      setApplications((prev) => prev.map((a) => (a.id === data.id ? data : a)));
      if (selectedApp?.id === data.id) setSelectedApp(data);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!spaceId || !deleteTarget?.id) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const { error } = await deleteSpacesBySpaceIdCvTrackerByApplicationId({
        path: { spaceId, applicationId: deleteTarget.id },
      });

      if (error) {
        setFeedback({
          severity: "error",
          message:
            (error as ProblemDetails)?.detail ??
            "Failed to delete application.",
        });
        return;
      }

      const removedId = deleteTarget.id;
      const label = `${deleteTarget.employerName} — ${deleteTarget.jobTitle}`;
      setApplications((prev) => prev.filter((a) => a.id !== removedId));
      if (selectedApp?.id === removedId) setSelectedApp(null);
      setDeleteTarget(null);
      setFeedback({
        severity: "success",
        message: `Deleted application: ${label}.`,
      });
    } finally {
      setDeleting(false);
    }
  };

  const spaceName =
    currentSpace?.id === spaceId ? currentSpace?.name : undefined;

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
            {spaceName ? `${spaceName} — CV Tracker` : "CV Tracker"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Track employers, job postings, application states, and tailored CVs.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", rowGap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            disabled={loading}
            onClick={() => void fetchApplications()}
          >
            Refresh
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<AutoAwesomeIcon />}
            onClick={() => openImportDialog("create")}
          >
            Import Listing
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreateDialog}
          >
            Add Application
          </Button>
        </Stack>
      </Stack>

      {/* Status Filter Chips */}
      <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", rowGap: 1 }}>
        <Chip
          label={`All (${statusCounts.All ?? 0})`}
          variant={statusFilter === "All" ? "filled" : "outlined"}
          color={statusFilter === "All" ? "primary" : "default"}
          onClick={() => setStatusFilter("All")}
        />
        {ALL_STATUSES.map((st) => (
          <Chip
            key={st}
            label={`${st} (${statusCounts[st] ?? 0})`}
            color={statusFilter === st ? STATUS_COLORS[st] : "default"}
            variant={statusFilter === st ? "filled" : "outlined"}
            onClick={() => setStatusFilter(st)}
          />
        ))}
      </Stack>

      {/* Search Bar */}
      <TextField
        size="small"
        fullWidth
        placeholder="Filter by employer, job title, location, or notes..."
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

      {feedback && (
        <Alert severity={feedback.severity} onClose={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      {/* Applications Table */}
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Employer & Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Applied</TableCell>
              <TableCell>Updated</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            )}

            {!loading && filteredApplications.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                  <Stack spacing={1} sx={{ alignItems: "center" }}>
                    <Typography variant="body1" color="text.secondary">
                      {applications.length === 0
                        ? "No applications tracked yet."
                        : "No applications match the current filters."}
                    </Typography>
                    {applications.length === 0 && (
                      <Stack direction="row" spacing={1}>
                        <Button
                          variant="outlined"
                          color="secondary"
                          size="small"
                          startIcon={<AutoAwesomeIcon />}
                          onClick={() => openImportDialog("create")}
                        >
                          Import from URL / Screenshot
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<AddIcon />}
                          onClick={openCreateDialog}
                        >
                          Add First Application
                        </Button>
                      </Stack>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              filteredApplications.map((app) => {
                const status = app.status ?? "Draft";
                const isUpdating = updatingStatusId === app.id;
                const isSelected = selectedApp?.id === app.id;

                return (
                  <TableRow
                    key={app.id}
                    hover
                    selected={isSelected}
                    sx={{ cursor: "pointer" }}
                    onClick={() => setSelectedApp(app)}
                  >
                    <TableCell>
                      <Stack spacing={0.25}>
                        <Stack
                          direction="row"
                          spacing={0.75}
                          sx={{ alignItems: "center" }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {app.employerName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            — {app.jobTitle}
                          </Typography>
                          {app.jobUrl && (
                            <Tooltip title="Open Job Posting">
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(
                                    app.jobUrl!,
                                    "_blank",
                                    "noopener,noreferrer",
                                  );
                                }}
                              >
                                <OpenInNewIcon fontSize="inherit" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                        {(app.location || app.salaryRange) && (
                          <Typography variant="caption" color="text.secondary">
                            {[app.location, app.salaryRange]
                              .filter(Boolean)
                              .join(" · ")}
                          </Typography>
                        )}
                      </Stack>
                    </TableCell>

                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Select
                        size="small"
                        value={status}
                        disabled={isUpdating}
                        onChange={(e) =>
                          void handleQuickStatusChange(
                            app,
                            e.target.value as CvApplicationStatus,
                          )
                        }
                        sx={{ minWidth: 132 }}
                        renderValue={(val) => (
                          <Chip
                            size="small"
                            label={val}
                            color={STATUS_COLORS[val as CvApplicationStatus]}
                          />
                        )}
                      >
                        {ALL_STATUSES.map((st) => (
                          <MenuItem key={st} value={st}>
                            <Chip
                              size="small"
                              label={st}
                              color={STATUS_COLORS[st]}
                            />
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>

                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {app.appliedAt
                          ? new Date(app.appliedAt).toLocaleDateString()
                          : "—"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {app.updatedAt
                          ? new Date(app.updatedAt).toLocaleDateString()
                          : "—"}
                      </Typography>
                    </TableCell>

                    <TableCell
                      align="right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Stack
                        direction="row"
                        spacing={0.25}
                        sx={{ justifyContent: "flex-end" }}
                      >
                        <Tooltip title="Inspect Application">
                          <IconButton
                            size="small"
                            onClick={() => setSelectedApp(app)}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Application">
                          <IconButton
                            size="small"
                            onClick={() => openEditDialog(app)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Application">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => setDeleteTarget(app)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Application Detail Drawer */}
      <Drawer
        anchor="right"
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              width: { xs: "100%", sm: 580 },
              bgcolor: "background.paper",
              backgroundImage: "none",
              borderLeft: 1,
              borderColor: "divider",
              overflowY: "auto",
              p: 2.5,
            },
          },
        }}
      >
        {selectedApp && (
          <Stack spacing={2} sx={{ pb: 2 }}>
            <Stack
              direction="row"
              spacing={1}
              sx={{
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  {selectedApp.employerName}
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                  {selectedApp.jobTitle}
                </Typography>
              </Box>
              <IconButton onClick={() => setSelectedApp(null)}>
                <CloseIcon />
              </IconButton>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 1 }}
            >
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel id="drawer-status-label">Status</InputLabel>
                <Select
                  labelId="drawer-status-label"
                  label="Status"
                  value={selectedApp.status ?? "Draft"}
                  disabled={updatingStatusId === selectedApp.id}
                  onChange={(e) =>
                    void handleQuickStatusChange(
                      selectedApp,
                      e.target.value as CvApplicationStatus,
                    )
                  }
                >
                  {ALL_STATUSES.map((st) => (
                    <MenuItem key={st} value={st}>
                      {st}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button
                size="small"
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={() => openEditDialog(selectedApp)}
              >
                Edit
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => setDeleteTarget(selectedApp)}
              >
                Delete
              </Button>
            </Stack>

            <Divider />

            {/* Employer Metadata */}
            <Stack spacing={0.75}>
              {selectedApp.jobUrl && (
                <Typography variant="body2">
                  <strong>Posting URL: </strong>
                  <Link
                    href={selectedApp.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {selectedApp.jobUrl}
                  </Link>
                </Typography>
              )}
              {selectedApp.location && (
                <Typography variant="body2">
                  <strong>Location: </strong>
                  {selectedApp.location}
                </Typography>
              )}
              {selectedApp.salaryRange && (
                <Typography variant="body2">
                  <strong>Salary Range: </strong>
                  {selectedApp.salaryRange}
                </Typography>
              )}
              {(selectedApp.contactPerson || selectedApp.contactEmail) && (
                <Typography variant="body2">
                  <strong>Contact: </strong>
                  {[selectedApp.contactPerson, selectedApp.contactEmail]
                    .filter(Boolean)
                    .join(" · ")}
                </Typography>
              )}
              {selectedApp.appliedAt && (
                <Typography variant="body2">
                  <strong>Applied: </strong>
                  {new Date(selectedApp.appliedAt).toLocaleString()}
                </Typography>
              )}
            </Stack>

            {/* Personalized CV Two-Tier AI Panel */}
            {spaceId && selectedApp.id && (
              <GeneratedCvPanel
                key={selectedApp.id}
                spaceId={spaceId}
                applicationId={selectedApp.id}
                employerName={selectedApp.employerName ?? "Employer"}
                onGenerationCompleted={() => void fetchApplications()}
              />
            )}

            {selectedApp.jobDescription && (
              <Box>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                >
                  Job Description
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{ p: 1.5, whiteSpace: "pre-wrap", maxHeight: 260, overflowY: "auto" }}
                >
                  <Typography variant="body2">
                    {selectedApp.jobDescription}
                  </Typography>
                </Paper>
              </Box>
            )}

            {selectedApp.employerNotes && (
              <Box>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                >
                  Employer & Tailoring Notes
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{ p: 1.5, whiteSpace: "pre-wrap" }}
                >
                  <Typography variant="body2">
                    {selectedApp.employerNotes}
                  </Typography>
                </Paper>
              </Box>
            )}
          </Stack>
        )}
      </Drawer>

      {/* Add / Edit Application Dialog */}
      <Dialog
        open={formOpen}
        onClose={() => !savingForm && !fillingFromUrl && setFormOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <Box component="form" onSubmit={handleSaveForm}>
          <DialogTitle>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              sx={{
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
              }}
            >
              <span>
                {editingApp ? "Edit Application" : "Add New CV Application"}
              </span>
              <Button
                size="small"
                variant="outlined"
                color="secondary"
                startIcon={<AutoAwesomeIcon />}
                disabled={savingForm || fillingFromUrl}
                onClick={() => openImportDialog("form")}
              >
                Import from Screenshot / URL
              </Button>
            </Stack>
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              {formExtractNotice && (
                <Alert
                  severity={formExtractNotice.severity}
                  onClose={() => setFormExtractNotice(null)}
                >
                  <Typography variant="body2">
                    {formExtractNotice.message}
                  </Typography>
                  {formExtractNotice.warnings &&
                    formExtractNotice.warnings.length > 0 && (
                      <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2 }}>
                        {formExtractNotice.warnings.map((w, idx) => (
                          <li key={idx}>
                            <Typography variant="caption">{w}</Typography>
                          </li>
                        ))}
                      </Box>
                    )}
                </Alert>
              )}

              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Employer Name"
                    required
                    size="small"
                    fullWidth
                    value={form.employerName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, employerName: e.target.value }))
                    }
                    placeholder="e.g. Acme Corp"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Job Title"
                    required
                    size="small"
                    fullWidth
                    value={form.jobTitle}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, jobTitle: e.target.value }))
                    }
                    placeholder="e.g. Senior .NET Engineer"
                  />
                </Grid>
              </Grid>

              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12, sm: 8 }}>
                  <Stack direction="row" spacing={1}>
                    <TextField
                      label="Job Posting URL (optional)"
                      size="small"
                      fullWidth
                      value={form.jobUrl}
                      disabled={fillingFromUrl}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, jobUrl: e.target.value }))
                      }
                      placeholder="https://company.com/careers/..."
                    />
                    <Tooltip title="Fetch & auto-fill fields from this URL">
                      <span>
                        <Button
                          variant="outlined"
                          color="secondary"
                          disabled={
                            !form.jobUrl.trim() || fillingFromUrl || savingForm
                          }
                          onClick={() => void handleFillFromUrl()}
                          startIcon={
                            fillingFromUrl ? (
                              <CircularProgress size={16} color="inherit" />
                            ) : (
                              <AutoAwesomeIcon />
                            )
                          }
                          sx={{ whiteSpace: "nowrap", height: 40 }}
                        >
                          {fillingFromUrl ? "Filling..." : "Fill from URL"}
                        </Button>
                      </span>
                    </Tooltip>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="app-status-label">Status</InputLabel>
                    <Select
                      labelId="app-status-label"
                      label="Status"
                      value={form.status}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          status: e.target.value as CvApplicationStatus,
                        }))
                      }
                    >
                      {ALL_STATUSES.map((st) => (
                        <MenuItem key={st} value={st}>
                          {st}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Location / Work Mode (optional)"
                    size="small"
                    fullWidth
                    value={form.location}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, location: e.target.value }))
                    }
                    placeholder="Remote / Hybrid — Warsaw"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Salary Range (optional)"
                    size="small"
                    fullWidth
                    value={form.salaryRange}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, salaryRange: e.target.value }))
                    }
                    placeholder="e.g. 22k - 28k PLN B2B"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Contact / Recruiter Name (optional)"
                    size="small"
                    fullWidth
                    value={form.contactPerson}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, contactPerson: e.target.value }))
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Contact Email (optional)"
                    type="email"
                    size="small"
                    fullWidth
                    value={form.contactEmail}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, contactEmail: e.target.value }))
                    }
                  />
                </Grid>
              </Grid>

              <TextField
                label="Job Description / Requirements"
                size="small"
                fullWidth
                multiline
                minRows={4}
                value={form.jobDescription}
                onChange={(e) =>
                  setForm((f) => ({ ...f, jobDescription: e.target.value }))
                }
                placeholder="Paste the job posting text here (used by the Heavy AI model to tailor your CV)..."
              />

              <TextField
                label="Employer & Tailoring Notes (optional)"
                size="small"
                fullWidth
                multiline
                minRows={3}
                value={form.employerNotes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, employerNotes: e.target.value }))
                }
                placeholder="Company context, referral info, specific projects or skills to emphasize for this employer..."
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setFormOpen(false)}
              disabled={savingForm}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={
                savingForm ||
                !form.employerName.trim() ||
                !form.jobTitle.trim()
              }
            >
              {editingApp ? "Save Changes" : "Add Application"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete Application</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Delete{" "}
            <strong>
              {deleteTarget?.employerName} — {deleteTarget?.jobTitle}
            </strong>
            ? This cannot be undone.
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
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* AI Import / Scaffold Job Listing Dialog */}
      {spaceId && (
        <ListingImportDialog
          key={importKey}
          open={importOpen}
          onClose={() => setImportOpen(false)}
          spaceId={spaceId}
          initialUrl={importTarget === "form" ? form.jobUrl : ""}
          onExtracted={(result) => {
            setImportOpen(false);
            applyExtractedListing(result, importTarget);
          }}
        />
      )}
    </Stack>
  );
};

export default SpaceCvTracker;
