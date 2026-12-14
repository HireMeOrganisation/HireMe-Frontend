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
import { Trans, useTranslation } from "react-i18next";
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

const STATUS_LABEL_KEYS = {
  Draft: "common.status.draft",
  Ready: "common.status.ready",
  Applied: "common.status.applied",
  Interviewing: "common.status.interviewing",
  Offer: "common.status.offer",
  Rejected: "common.status.rejected",
  Ghosted: "common.status.ghosted",
  Archived: "common.status.archived",
} as const;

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
  const { t, i18n } = useTranslation();
  const [currentSpace] = useSpaceStoreShallow((state) => [state.currentSpace]);
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(i18n.language),
    [i18n.language],
  );
  const dateTimeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(i18n.language, {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    [i18n.language],
  );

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
          (error as ProblemDetails)?.detail ?? t("cv.tracker.loadFailed"),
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
            (error as ProblemDetails)?.detail ??
            i18n.t("cv.tracker.loadFailed"),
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
  }, [spaceId, i18n]);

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
    const notice = {
      severity: warnings.length > 0 ? ("warning" as const) : ("info" as const),
      message: result.scrapeMethod
        ? t("cv.tracker.scaffoldedNoticeVia", {
            model: result.modelUsed ?? t("cv.tracker.aiFallback"),
            method: result.scrapeMethod,
          })
        : t("cv.tracker.scaffoldedNotice", {
            model: result.modelUsed ?? t("cv.tracker.aiFallback"),
          }),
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
          ?.detail ?? t("cv.tracker.extractUrlFailed");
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
              t("cv.tracker.updateFailed"),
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
          message: t("cv.tracker.updated", {
            employer: data.employerName,
            jobTitle: data.jobTitle,
          }),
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
              t("cv.tracker.createFailed"),
          });
          return;
        }

        setApplications((prev) => [data, ...prev]);
        setSelectedApp(data);
        setFormOpen(false);
        setFeedback({
          severity: "success",
          message: t("cv.tracker.added", {
            employer: data.employerName,
            jobTitle: data.jobTitle,
          }),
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
            (error as ProblemDetails)?.detail ??
            t("cv.tracker.statusUpdateFailed"),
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
            t("cv.tracker.deleteFailed"),
        });
        return;
      }

      const removedId = deleteTarget.id;
      setApplications((prev) => prev.filter((a) => a.id !== removedId));
      if (selectedApp?.id === removedId) setSelectedApp(null);
      setDeleteTarget(null);
      setFeedback({
        severity: "success",
        message: t("cv.tracker.deleted", {
          employer: deleteTarget.employerName,
          jobTitle: deleteTarget.jobTitle,
        }),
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
            {spaceName
              ? t("cv.tracker.titleWithSpace", { space: spaceName })
              : t("cv.tracker.title")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t("cv.tracker.subtitle")}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", rowGap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            disabled={loading}
            onClick={() => void fetchApplications()}
          >
            {t("common.actions.refresh")}
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<AutoAwesomeIcon />}
            onClick={() => openImportDialog("create")}
          >
            {t("cv.tracker.importListing")}
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreateDialog}
          >
            {t("cv.tracker.addApplication")}
          </Button>
        </Stack>
      </Stack>

      {/* Status Filter Chips */}
      <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", rowGap: 1 }}>
        <Chip
          label={t("cv.tracker.allCount", {
            count: statusCounts.All ?? 0,
          })}
          variant={statusFilter === "All" ? "filled" : "outlined"}
          color={statusFilter === "All" ? "primary" : "default"}
          onClick={() => setStatusFilter("All")}
        />
        {ALL_STATUSES.map((st) => (
          <Chip
            key={st}
            label={t("cv.tracker.statusCount", {
              status: t(STATUS_LABEL_KEYS[st]),
              count: statusCounts[st] ?? 0,
            })}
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
        placeholder={t("cv.tracker.searchPlaceholder")}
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
              <TableCell>{t("cv.tracker.columns.employerRole")}</TableCell>
              <TableCell>{t("cv.tracker.columns.status")}</TableCell>
              <TableCell>{t("cv.tracker.columns.applied")}</TableCell>
              <TableCell>{t("cv.tracker.columns.updated")}</TableCell>
              <TableCell align="right">
                {t("cv.tracker.columns.actions")}
              </TableCell>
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
                        ? t("cv.tracker.empty.none")
                        : t("cv.tracker.empty.noMatch")}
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
                          {t("cv.tracker.importFromSource")}
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<AddIcon />}
                          onClick={openCreateDialog}
                        >
                          {t("cv.tracker.addFirstApplication")}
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
                            <Tooltip title={t("cv.tracker.tooltips.openPosting")}>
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
                            label={t(
                              STATUS_LABEL_KEYS[val as CvApplicationStatus],
                            )}
                            color={STATUS_COLORS[val as CvApplicationStatus]}
                          />
                        )}
                      >
                        {ALL_STATUSES.map((st) => (
                          <MenuItem key={st} value={st}>
                            <Chip
                              size="small"
                              label={t(STATUS_LABEL_KEYS[st])}
                              color={STATUS_COLORS[st]}
                            />
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>

                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {app.appliedAt
                          ? dateFormatter.format(new Date(app.appliedAt))
                          : "—"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {app.updatedAt
                          ? dateFormatter.format(new Date(app.updatedAt))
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
                        <Tooltip title={t("cv.tracker.tooltips.inspect")}>
                          <IconButton
                            size="small"
                            onClick={() => setSelectedApp(app)}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t("cv.tracker.tooltips.edit")}>
                          <IconButton
                            size="small"
                            onClick={() => openEditDialog(app)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t("cv.tracker.tooltips.delete")}>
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
                <InputLabel id="drawer-status-label">
                  {t("cv.tracker.details.status")}
                </InputLabel>
                <Select
                  labelId="drawer-status-label"
                  label={t("cv.tracker.details.status")}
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
                      {t(STATUS_LABEL_KEYS[st])}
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
                {t("common.actions.edit")}
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => setDeleteTarget(selectedApp)}
              >
                {t("common.actions.delete")}
              </Button>
            </Stack>

            <Divider />

            {/* Employer Metadata */}
            <Stack spacing={0.75}>
              {selectedApp.jobUrl && (
                <Typography variant="body2">
                  <strong>{t("cv.tracker.details.postingUrl")}: </strong>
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
                  <strong>{t("cv.tracker.details.location")}: </strong>
                  {selectedApp.location}
                </Typography>
              )}
              {selectedApp.salaryRange && (
                <Typography variant="body2">
                  <strong>{t("cv.tracker.details.salaryRange")}: </strong>
                  {selectedApp.salaryRange}
                </Typography>
              )}
              {(selectedApp.contactPerson || selectedApp.contactEmail) && (
                <Typography variant="body2">
                  <strong>{t("cv.tracker.details.contact")}: </strong>
                  {[selectedApp.contactPerson, selectedApp.contactEmail]
                    .filter(Boolean)
                    .join(" · ")}
                </Typography>
              )}
              {selectedApp.appliedAt && (
                <Typography variant="body2">
                  <strong>{t("cv.tracker.details.applied")}: </strong>
                  {dateTimeFormatter.format(new Date(selectedApp.appliedAt))}
                </Typography>
              )}
            </Stack>

            {/* Personalized CV Two-Tier AI Panel */}
            {spaceId && selectedApp.id && (
              <GeneratedCvPanel
                key={selectedApp.id}
                spaceId={spaceId}
                applicationId={selectedApp.id}
                employerName={
                  selectedApp.employerName ?? t("cv.tracker.employerFallback")
                }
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
                  {t("cv.tracker.details.jobDescription")}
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
                  {t("cv.tracker.details.notes")}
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
                {editingApp
                  ? t("cv.tracker.form.editTitle")
                  : t("cv.tracker.form.addTitle")}
              </span>
              <Button
                size="small"
                variant="outlined"
                color="secondary"
                startIcon={<AutoAwesomeIcon />}
                disabled={savingForm || fillingFromUrl}
                onClick={() => openImportDialog("form")}
              >
                {t("cv.tracker.form.importButton")}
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
                    label={t("cv.tracker.form.employerName")}
                    required
                    size="small"
                    fullWidth
                    value={form.employerName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, employerName: e.target.value }))
                    }
                    placeholder={t("cv.tracker.form.employerNamePlaceholder")}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label={t("cv.tracker.form.jobTitle")}
                    required
                    size="small"
                    fullWidth
                    value={form.jobTitle}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, jobTitle: e.target.value }))
                    }
                    placeholder={t("cv.tracker.form.jobTitlePlaceholder")}
                  />
                </Grid>
              </Grid>

              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12, sm: 8 }}>
                  <Stack direction="row" spacing={1}>
                    <TextField
                      label={t("cv.tracker.form.jobUrl")}
                      size="small"
                      fullWidth
                      value={form.jobUrl}
                      disabled={fillingFromUrl}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, jobUrl: e.target.value }))
                      }
                      placeholder="https://company.com/careers/..."
                    />
                    <Tooltip title={t("cv.tracker.form.fillTooltip")}>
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
                          {fillingFromUrl
                            ? t("cv.tracker.form.filling")
                            : t("cv.tracker.form.fill")}
                        </Button>
                      </span>
                    </Tooltip>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="app-status-label">
                      {t("cv.tracker.form.status")}
                    </InputLabel>
                    <Select
                      labelId="app-status-label"
                      label={t("cv.tracker.form.status")}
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
                          {t(STATUS_LABEL_KEYS[st])}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label={t("cv.tracker.form.location")}
                    size="small"
                    fullWidth
                    value={form.location}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, location: e.target.value }))
                    }
                    placeholder={t("cv.tracker.form.locationPlaceholder")}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label={t("cv.tracker.form.salaryRange")}
                    size="small"
                    fullWidth
                    value={form.salaryRange}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, salaryRange: e.target.value }))
                    }
                    placeholder={t("cv.tracker.form.salaryRangePlaceholder")}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label={t("cv.tracker.form.contactPerson")}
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
                    label={t("cv.tracker.form.contactEmail")}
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
                label={t("cv.tracker.form.jobDescription")}
                size="small"
                fullWidth
                multiline
                minRows={4}
                value={form.jobDescription}
                onChange={(e) =>
                  setForm((f) => ({ ...f, jobDescription: e.target.value }))
                }
                placeholder={t(
                  "cv.tracker.form.jobDescriptionPlaceholder",
                )}
              />

              <TextField
                label={t("cv.tracker.form.notes")}
                size="small"
                fullWidth
                multiline
                minRows={3}
                value={form.employerNotes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, employerNotes: e.target.value }))
                }
                placeholder={t("cv.tracker.form.notesPlaceholder")}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setFormOpen(false)}
              disabled={savingForm}
            >
              {t("common.actions.cancel")}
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
              {editingApp
                ? t("cv.tracker.form.saveChanges")
                : t("cv.tracker.addApplication")}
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
        <DialogTitle>{t("cv.tracker.deleteDialog.title")}</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            <Trans
              i18nKey="cv.tracker.deleteDialog.confirm"
              values={{
                employer: deleteTarget?.employerName ?? "",
                jobTitle: deleteTarget?.jobTitle ?? "",
              }}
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
            {t("common.actions.delete")}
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
