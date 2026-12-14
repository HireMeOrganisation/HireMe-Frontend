import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import BoltIcon from "@mui/icons-material/Bolt";
import CloseIcon from "@mui/icons-material/Close";
import CodeIcon from "@mui/icons-material/Code";
import DeleteIcon from "@mui/icons-material/Delete";
import DownloadIcon from "@mui/icons-material/Download";
import PreviewIcon from "@mui/icons-material/Preview";
import PrintIcon from "@mui/icons-material/Print";
import PsychologyIcon from "@mui/icons-material/Psychology";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  deleteSpacesBySpaceIdCvTrackerByApplicationIdCvsByCvId,
  getSpacesBySpaceIdCvTrackerByApplicationIdCvs,
  getSpacesBySpaceIdCvTrackerByApplicationIdCvsByCvId,
  postSpacesBySpaceIdCvTrackerByApplicationIdGenerateCv,
  type CvGenerationMode,
  type GeneratedCvDetailDto,
  type GeneratedCvStatus,
  type GeneratedCvSummaryDto,
  type ProblemDetails,
} from "../api";
import { client } from "../api/client.gen";
import useSpaceStoreShallow from "../stores/spaceState.ts";

const IN_PROGRESS_STATUSES: ReadonlySet<GeneratedCvStatus> = new Set([
  "Pending",
  "FetchingJob",
  "Planning",
  "Generating",
  "RenderingPdf",
]);

const STATUS_LABEL_KEYS = {
  Pending: "cv.generated.status.pending",
  FetchingJob: "cv.generated.status.fetchingJob",
  Planning: "cv.generated.status.planning",
  Generating: "cv.generated.status.generating",
  RenderingPdf: "cv.generated.status.renderingPdf",
  Completed: "cv.generated.status.completed",
  Failed: "cv.generated.status.failed",
} as const;

const STATUS_COLORS: Record<
  GeneratedCvStatus,
  "default" | "primary" | "secondary" | "info" | "success" | "warning" | "error"
> = {
  Pending: "default",
  FetchingJob: "info",
  Planning: "secondary",
  Generating: "primary",
  RenderingPdf: "info",
  Completed: "success",
  Failed: "error",
};

interface GeneratedCvPanelProps {
  spaceId: string;
  applicationId: string;
  employerName: string;
  onGenerationCompleted?: () => void;
}

export const GeneratedCvPanel = ({
  spaceId,
  applicationId,
  employerName,
  onGenerationCompleted,
}: GeneratedCvPanelProps) => {
  const { t, i18n } = useTranslation();
  const [currentSpace] = useSpaceStoreShallow((state) => [state.currentSpace]);
  const dateTimeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(i18n.language, {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    [i18n.language],
  );
  const spaceHasPhoto = Boolean(
    currentSpace?.id === spaceId && currentSpace.hasPhoto,
  );

  const [cvs, setCvs] = useState<GeneratedCvSummaryDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [generationMode, setGenerationMode] =
    useState<CvGenerationMode>("TwoTier");
  const [includePhoto, setIncludePhoto] = useState<boolean>(true);
  const [customInstructions, setCustomInstructions] = useState<string>("");
  const [enqueuing, setEnqueuing] = useState<boolean>(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    severity: "success" | "error" | "info";
    message: string;
  } | null>(null);

  // Preview dialog state
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [previewLoading, setPreviewLoading] = useState<boolean>(false);
  const [previewTab, setPreviewTab] = useState<number>(0);
  const [previewDetail, setPreviewDetail] =
    useState<GeneratedCvDetailDto | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const hadInProgressRef = useRef<boolean>(false);

  const hasInProgress = cvs.some(
    (c) => c.status && IN_PROGRESS_STATUSES.has(c.status),
  );

  // Initial load when application changes
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } =
        await getSpacesBySpaceIdCvTrackerByApplicationIdCvs({
          path: { spaceId, applicationId },
        });
      if (cancelled) return;

      if (error || !data) {
        setFeedback({
          severity: "error",
          message:
            (error as ProblemDetails)?.detail ??
            i18n.t("cv.generated.loadFailed"),
        });
      } else {
        setCvs(data);
        hadInProgressRef.current = data.some(
          (c) => c.status && IN_PROGRESS_STATUSES.has(c.status),
        );
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [spaceId, applicationId, i18n]);

  // Poll every 2.5s while any CV generation job is running
  useEffect(() => {
    if (!hasInProgress) return;

    const timer = window.setInterval(async () => {
      const { data } = await getSpacesBySpaceIdCvTrackerByApplicationIdCvs({
        path: { spaceId, applicationId },
      });
      if (!data) return;

      setCvs(data);
      const stillRunning = data.some(
        (c) => c.status && IN_PROGRESS_STATUSES.has(c.status),
      );
      if (hadInProgressRef.current && !stillRunning) {
        hadInProgressRef.current = false;
        onGenerationCompleted?.();
      }
    }, 2500);

    return () => window.clearInterval(timer);
  }, [hasInProgress, spaceId, applicationId, onGenerationCompleted]);

  const handleRefresh = async () => {
    setLoading(true);
    const { data, error } = await getSpacesBySpaceIdCvTrackerByApplicationIdCvs(
      {
        path: { spaceId, applicationId },
      },
    );
    if (!error && data) {
      setCvs(data);
    }
    setLoading(false);
  };

  const handleGenerate = async () => {
    setEnqueuing(true);
    setFeedback(null);
    try {
      const { data, error } =
        await postSpacesBySpaceIdCvTrackerByApplicationIdGenerateCv({
          path: { spaceId, applicationId },
          body: {
            customInstructions: customInstructions.trim() || null,
            useWorkhorseOnly: generationMode === "WorkhorseOnly",
            mode: generationMode,
            includePhoto: spaceHasPhoto && includePhoto,
          },
        });

      if (error || !data) {
        setFeedback({
          severity: "error",
          message:
            (error as ProblemDetails)?.detail ??
            t("cv.generated.enqueueFailed"),
        });
        return;
      }

      hadInProgressRef.current = true;
      setCvs((prev) => [data, ...prev]);
      setCustomInstructions("");
      setFeedback({
        severity: "info",
        message:
          generationMode === "HeavyOnly"
            ? t("cv.generated.queued.heavy", { version: data.version })
            : generationMode === "WorkhorseOnly"
              ? t("cv.generated.queued.workhorse", { version: data.version })
              : t("cv.generated.queued.twoTier", {
                  version: data.version,
                }),
      });
    } finally {
      setEnqueuing(false);
    }
  };

  const handleOpenPreview = async (cvId: string) => {
    setPreviewOpen(true);
    setPreviewTab(0);
    setPreviewLoading(true);
    setPreviewDetail(null);

    const { data, error } =
      await getSpacesBySpaceIdCvTrackerByApplicationIdCvsByCvId({
        path: { spaceId, applicationId, cvId },
      });

    if (error || !data) {
      setFeedback({
        severity: "error",
        message:
          (error as ProblemDetails)?.detail ??
          t("cv.generated.previewLoadFailed"),
      });
      setPreviewOpen(false);
    } else {
      setPreviewDetail(data);
    }
    setPreviewLoading(false);
  };

  const handleDownloadPdf = async (cvId: string, version?: number) => {
    setDownloadingId(cvId);
    setFeedback(null);
    try {
      const response = await client.instance.get<Blob>(
        `/Spaces/${spaceId}/CvTracker/${applicationId}/Cvs/${cvId}/Download`,
        { responseType: "blob" },
      );

      const blobUrl = URL.createObjectURL(response.data);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${employerName.replace(/\s+/g, "_")}_CV_v${version ?? 1}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      setFeedback({
        severity: "error",
        message: t("cv.generated.downloadFailed"),
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDeleteVersion = async (cvId: string) => {
    setDeletingId(cvId);
    setFeedback(null);
    try {
      const { error } =
        await deleteSpacesBySpaceIdCvTrackerByApplicationIdCvsByCvId({
          path: { spaceId, applicationId, cvId },
        });
      if (error) {
        setFeedback({
          severity: "error",
          message:
            (error as ProblemDetails)?.detail ??
            t("cv.generated.deleteFailed"),
        });
        return;
      }
      setCvs((prev) => prev.filter((c) => c.id !== cvId));
      if (previewDetail?.id === cvId) {
        setPreviewOpen(false);
        setPreviewDetail(null);
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handlePrintIframe = () => {
    iframeRef.current?.contentWindow?.print();
  };

  return (
    <Card
      variant="outlined"
      sx={{
        flexShrink: 0,
        overflow: "visible",
        bgcolor: "background.default",
      }}
    >
      <CardContent sx={{ "&:last-child": { pb: 2 } }}>
        <Stack spacing={1.75}>
          <Stack
            direction="row"
            spacing={1}
            sx={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
              <AutoAwesomeIcon color="secondary" fontSize="small" />
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {t("cv.generated.title", { count: cvs.length })}
              </Typography>
            </Stack>
            <Tooltip title={t("cv.generated.refresh")}>
              <span>
                <IconButton
                  size="small"
                  disabled={loading}
                  onClick={() => void handleRefresh()}
                >
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>

          <ToggleButtonGroup
            size="small"
            exclusive
            fullWidth
            value={generationMode}
            disabled={enqueuing}
            onChange={(_, val: CvGenerationMode | null) => {
              if (val) setGenerationMode(val);
            }}
          >
            <ToggleButton value="TwoTier" sx={{ textTransform: "none", px: 1 }}>
              <AutoAwesomeIcon fontSize="small" sx={{ mr: 0.5 }} />
              {t("cv.generated.mode.twoTier")}
            </ToggleButton>
            <ToggleButton value="HeavyOnly" sx={{ textTransform: "none", px: 1 }}>
              <PsychologyIcon fontSize="small" sx={{ mr: 0.5 }} />
              {t("cv.generated.mode.heavyOnly")}
            </ToggleButton>
            <ToggleButton
              value="WorkhorseOnly"
              sx={{ textTransform: "none", px: 1 }}
            >
              <BoltIcon fontSize="small" sx={{ mr: 0.5 }} />
              {t("cv.generated.mode.workhorseOnly")}
            </ToggleButton>
          </ToggleButtonGroup>

          {spaceHasPhoto && (
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={includePhoto}
                  disabled={enqueuing}
                  onChange={(e) => setIncludePhoto(e.target.checked)}
                />
              }
              label={
                <Typography variant="body2">
                  {t("cv.generated.includePhoto")}
                </Typography>
              }
            />
          )}

          <TextField
            size="small"
            fullWidth
            multiline
            minRows={2}
            label={t("cv.generated.instructions")}
            placeholder={t("cv.generated.instructionsPlaceholder")}
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
          />

          <Button
            variant="contained"
            color="secondary"
            startIcon={
              enqueuing ? (
                <CircularProgress size={16} color="inherit" />
              ) : generationMode === "WorkhorseOnly" ? (
                <BoltIcon />
              ) : generationMode === "HeavyOnly" ? (
                <PsychologyIcon />
              ) : (
                <AutoAwesomeIcon />
              )
            }
            disabled={enqueuing}
            onClick={() => void handleGenerate()}
          >
            {cvs.length > 0
              ? generationMode === "HeavyOnly"
                ? t("cv.generated.regenerate.heavy")
                : generationMode === "WorkhorseOnly"
                  ? t("cv.generated.regenerate.workhorse")
                  : t("cv.generated.regenerate.personalized")
              : generationMode === "HeavyOnly"
                ? t("cv.generated.generate.heavy")
                : generationMode === "WorkhorseOnly"
                  ? t("cv.generated.generate.workhorse")
                  : t("cv.generated.generate.personalized")}
          </Button>

          {feedback && (
            <Alert
              severity={feedback.severity}
              onClose={() => setFeedback(null)}
            >
              {feedback.message}
            </Alert>
          )}

          {loading && (
            <Stack
              direction="row"
              spacing={1}
              sx={{ py: 1, alignItems: "center" }}
            >
              <CircularProgress size={18} />
              <Typography variant="caption" color="text.secondary">
                {t("cv.generated.loading")}
              </Typography>
            </Stack>
          )}

          {!loading && cvs.length === 0 && (
            <Typography variant="caption" color="text.secondary">
              {generationMode === "HeavyOnly"
                ? t("cv.generated.empty.heavy")
                : generationMode === "WorkhorseOnly"
                  ? t("cv.generated.empty.workhorse")
                  : t("cv.generated.empty.twoTier")}
            </Typography>
          )}

          {!loading && cvs.length > 0 && (
            <Stack spacing={1.25}>
              {cvs.map((cv) => {
                const status = cv.status ?? "Pending";
                const running = IN_PROGRESS_STATUSES.has(status);
                return (
                  <Paper key={cv.id} variant="outlined" sx={{ p: 1.25 }}>
                    <Stack spacing={1}>
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Stack
                          direction="row"
                          spacing={0.75}
                          sx={{ alignItems: "center", flexWrap: "wrap" }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            v{cv.version}
                          </Typography>
                          <Chip
                            size="small"
                            label={t(STATUS_LABEL_KEYS[status])}
                            color={STATUS_COLORS[status]}
                          />
                          {cv.heavyModelUsed && !cv.workhorseModelUsed && (
                            <Chip
                              size="small"
                              variant="outlined"
                              color="secondary"
                              label={t("cv.generated.mode.heavyOnly")}
                            />
                          )}
                          {!cv.heavyModelUsed && cv.workhorseModelUsed && (
                            <Chip
                              size="small"
                              variant="outlined"
                              label={t("cv.generated.mode.workhorseOnly")}
                            />
                          )}
                        </Stack>

                        <Stack direction="row" spacing={0.25}>
                          {cv.hasHtml && cv.id && (
                            <Tooltip title={t("cv.generated.tooltips.preview")}>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => void handleOpenPreview(cv.id!)}
                              >
                                <PreviewIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {cv.hasPdf && cv.id && (
                            <Tooltip title={t("cv.generated.tooltips.download")}>
                              <span>
                                <IconButton
                                  size="small"
                                  color="success"
                                  disabled={downloadingId === cv.id}
                                  onClick={() =>
                                    void handleDownloadPdf(cv.id!, cv.version)
                                  }
                                >
                                  <DownloadIcon fontSize="small" />
                                </IconButton>
                              </span>
                            </Tooltip>
                          )}
                          {cv.id && (
                            <Tooltip title={t("cv.generated.tooltips.delete")}>
                              <span>
                                <IconButton
                                  size="small"
                                  color="error"
                                  disabled={deletingId === cv.id || running}
                                  onClick={() =>
                                    void handleDeleteVersion(cv.id!)
                                  }
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </span>
                            </Tooltip>
                          )}
                        </Stack>
                      </Stack>

                      {running && <LinearProgress />}

                      <Typography variant="caption" color="text.secondary">
                        {cv.createdAt
                          ? dateTimeFormatter.format(new Date(cv.createdAt))
                          : ""}
                        {cv.heavyModelUsed ? ` · Heavy: ${cv.heavyModelUsed}` : ""}
                        {cv.workhorseModelUsed
                          ? ` · Workhorse: ${cv.workhorseModelUsed}`
                          : ""}
                      </Typography>

                      {cv.customInstructions && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontStyle: "italic" }}
                        >
                          &ldquo;{cv.customInstructions}&rdquo;
                        </Typography>
                      )}

                      {cv.errorMessage && (
                        <Alert
                          severity={status === "Failed" ? "error" : "warning"}
                          sx={{ py: 0.25 }}
                        >
                          <Typography variant="caption">
                            {cv.errorMessage}
                          </Typography>
                        </Alert>
                      )}
                    </Stack>
                  </Paper>
                );
              })}
            </Stack>
          )}
        </Stack>
      </CardContent>

      {/* Live Preview & Blueprint Modal */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>
          <Stack
            direction="row"
            spacing={1}
            sx={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <Typography variant="h6">
              {previewDetail?.version
                ? t("cv.generated.preview.titleWithVersion", {
                    employer: employerName,
                    version: previewDetail.version,
                  })
                : t("cv.generated.preview.title", {
                    employer: employerName,
                  })}
            </Typography>
            <IconButton onClick={() => setPreviewOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Stack>
        </DialogTitle>

        <Divider />

        <Tabs
          value={previewTab}
          onChange={(_, next: number) => setPreviewTab(next)}
          sx={{ px: 2, borderBottom: 1, borderColor: "divider" }}
        >
          <Tab
            icon={<PreviewIcon fontSize="small" />}
            iconPosition="start"
            label={t("cv.generated.preview.renderedTab")}
          />
          <Tab
            icon={<CodeIcon fontSize="small" />}
            iconPosition="start"
            label={t("cv.generated.preview.blueprintTab")}
          />
        </Tabs>

        <DialogContent sx={{ p: 0, height: "75vh" }}>
          {previewLoading && (
            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                height: "100%",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <CircularProgress size={24} />
              <Typography color="text.secondary">
                {t("cv.generated.preview.loading")}
              </Typography>
            </Stack>
          )}

          {!previewLoading && previewDetail && previewTab === 0 && (
            <Box sx={{ width: "100%", height: "100%", bgcolor: "#e2e8f0", p: 2 }}>
              <iframe
                ref={iframeRef}
                title={t("cv.generated.preview.iframeTitle")}
                sandbox="allow-same-origin allow-modals"
                srcDoc={previewDetail.renderedHtml ?? ""}
                style={{
                  width: "100%",
                  height: "100%",
                  border: "none",
                  backgroundColor: "#ffffff",
                  borderRadius: 4,
                  boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
                }}
              />
            </Box>
          )}

          {!previewLoading && previewDetail && previewTab === 1 && (
            <Box
              component="pre"
              sx={{
                m: 0,
                p: 2,
                height: "100%",
                overflow: "auto",
                fontSize: "0.82rem",
                fontFamily: "monospace",
              }}
            >
              {previewDetail.heavyBlueprintJson ||
                t("cv.generated.preview.noBlueprint")}
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>
            {t("common.actions.close")}
          </Button>
          {previewDetail?.renderedHtml && (
            <Button
              variant="outlined"
              startIcon={<PrintIcon />}
              onClick={handlePrintIframe}
            >
              {t("cv.generated.preview.print")}
            </Button>
          )}
          {previewDetail?.hasPdf && previewDetail.id && (
            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              disabled={downloadingId === previewDetail.id}
              onClick={() =>
                void handleDownloadPdf(previewDetail.id!, previewDetail.version)
              }
            >
              {t("cv.generated.tooltips.download")}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Card>
  );
};

export default GeneratedCvPanel;
