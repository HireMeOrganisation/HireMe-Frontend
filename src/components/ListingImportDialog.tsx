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
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import BoltIcon from "@mui/icons-material/Bolt";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ContentPasteIcon from "@mui/icons-material/ContentPaste";
import DescriptionIcon from "@mui/icons-material/Description";
import LinkIcon from "@mui/icons-material/Link";
import PsychologyIcon from "@mui/icons-material/Psychology";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type {
  AiExtractListingResponse,
  AiSlot,
  ProblemDetails,
} from "../api";
import { client } from "../api/client.gen";
import i18n from "../i18n";
import usePageStoreShallow from "../stores/pageState.ts";

interface AttachedItem {
  id: string;
  file: File;
  previewUrl?: string;
}

interface ListingImportDialogProps {
  open: boolean;
  onClose: () => void;
  spaceId: string;
  initialUrl?: string;
  onExtracted: (result: AiExtractListingResponse) => void;
}

const isImageFile = (file: File) =>
  file.type.startsWith("image/") ||
  /\.(png|jpe?g|webp|gif)$/i.test(file.name);

const formatBytes = (bytes: number) => {
  if (bytes < 1024) {
    return i18n.t("common.units.bytes", {
      value: new Intl.NumberFormat(i18n.language).format(bytes),
    });
  }
  if (bytes < 1024 * 1024) {
    return i18n.t("common.units.kb", {
      value: new Intl.NumberFormat(i18n.language, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(bytes / 1024),
    });
  }
  return i18n.t("common.units.mb", {
    value: new Intl.NumberFormat(i18n.language, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(bytes / (1024 * 1024)),
  });
};

export const ListingImportDialog = ({
  open,
  onClose,
  spaceId,
  initialUrl,
  onExtracted,
}: ListingImportDialogProps) => {
  const { t, i18n } = useTranslation();
  const [maxProfileImportFileSizeMb] = usePageStoreShallow((state) => [
    state.maxProfileImportFileSizeMb,
  ]);
  const maxFileSizeLabel = new Intl.NumberFormat(i18n.language).format(
    maxProfileImportFileSizeMb,
  );

  const [modelSlot, setModelSlot] = useState<AiSlot>("Heavy");
  const [url, setUrl] = useState<string>(initialUrl ?? "");
  const [rawText, setRawText] = useState<string>("");
  const [attachments, setAttachments] = useState<AttachedItem[]>([]);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [extracting, setExtracting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const nextIdRef = useRef<number>(1);
  const createdUrlsRef = useRef<Set<string>>(new Set());

  // Revoke any remaining object URLs on unmount
  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      for (const previewUrl of urls) {
        URL.revokeObjectURL(previewUrl);
      }
      urls.clear();
    };
  }, []);

  const addFiles = useCallback(
    (incomingList: File[]) => {
      if (incomingList.length === 0) return;

      if (maxProfileImportFileSizeMb > 0) {
        const maxBytes = maxProfileImportFileSizeMb * 1024 * 1024;
        const oversized = incomingList.find((f) => f.size > maxBytes);
        if (oversized) {
          setError(
            t("cv.import.fileTooLarge", {
              name: oversized.name,
              max: maxFileSizeLabel,
            }),
          );
          return;
        }
      }

      setError(null);
      setAttachments((prev) => {
        const next = [...prev];
        for (const file of incomingList) {
          if (
            next.some(
              (a) => a.file.name === file.name && a.file.size === file.size,
            )
          ) {
            continue;
          }
          const previewUrl = isImageFile(file)
            ? URL.createObjectURL(file)
            : undefined;
          if (previewUrl) {
            createdUrlsRef.current.add(previewUrl);
          }
          next.push({
            id: `att-${nextIdRef.current++}`,
            file,
            previewUrl,
          });
        }
        return next;
      });
    },
    [maxProfileImportFileSizeMb, maxFileSizeLabel, t],
  );

  // Support Ctrl+V / Cmd+V pasting screenshots directly while the dialog is open
  useEffect(() => {
    if (!open) return;

    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const pastedImages: File[] = [];
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const blob = item.getAsFile();
          if (blob) {
            const ext =
              item.type === "image/jpeg"
                ? "jpg"
                : item.type === "image/webp"
                  ? "webp"
                  : "png";
            const fileName =
              blob.name && blob.name !== "image.png"
                ? blob.name
                : `screenshot-${nextIdRef.current}.${ext}`;
            pastedImages.push(new File([blob], fileName, { type: item.type }));
          }
        }
      }

      if (pastedImages.length > 0) {
        e.preventDefault();
        addFiles(pastedImages);
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [open, addFiles]);

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        createdUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((a) => a.id !== id);
    });
  };

  const resetAndClose = () => {
    if (extracting) return;
    for (const item of attachments) {
      if (item.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
        createdUrlsRef.current.delete(item.previewUrl);
      }
    }
    setAttachments([]);
    setRawText("");
    setError(null);
    onClose();
  };

  const handleExtract = async () => {
    if (!url.trim() && attachments.length === 0 && !rawText.trim()) return;

    setExtracting(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("modelSlot", modelSlot);
      if (url.trim()) {
        formData.append("url", url.trim());
      }
      if (rawText.trim()) {
        formData.append("rawText", rawText.trim());
      }
      for (const att of attachments) {
        formData.append("files", att.file);
      }

      const response = await client.instance.post<AiExtractListingResponse>(
        `/Spaces/${spaceId}/CvTracker/AiExtractListing`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      for (const item of attachments) {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
          createdUrlsRef.current.delete(item.previewUrl);
        }
      }
      setAttachments([]);
      setRawText("");
      setUrl("");
      onExtracted(response.data);
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: ProblemDetails } })?.response?.data
          ?.detail ?? t("cv.import.extractFailed", { model: modelSlot });
      setError(detail);
    } finally {
      setExtracting(false);
    }
  };

  const canSubmit =
    !extracting &&
    (Boolean(url.trim()) || attachments.length > 0 || Boolean(rawText.trim()));

  return (
    <Dialog
      open={open}
      onClose={resetAndClose}
      fullWidth
      maxWidth="md"
      slotProps={{
        paper: {
          elevation: 0,
          sx: {
            bgcolor: "background.paper",
            backgroundImage: "none",
            border: 1,
            borderColor: "divider",
          },
        },
      }}
    >
      <DialogTitle>
        <Stack
          direction="row"
          spacing={1}
          sx={{ justifyContent: "space-between", alignItems: "center" }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <AutoAwesomeIcon color="secondary" />
            <Box>
              <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
                {t("cv.import.title")}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t("cv.import.subtitle")}
              </Typography>
            </Box>
          </Stack>
          <IconButton
            size="small"
            onClick={resetAndClose}
            disabled={extracting}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2.25}>
          {/* Model Slot Selector */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.25}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
            }}
          >
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {t("cv.import.model.title")}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t("cv.import.model.hint")}
              </Typography>
            </Box>
            <ToggleButtonGroup
              size="small"
              exclusive
              value={modelSlot}
              disabled={extracting}
              onChange={(_, val: AiSlot | null) => {
                if (val) setModelSlot(val);
              }}
            >
              <ToggleButton
                value="Heavy"
                sx={{ textTransform: "none", px: 1.5 }}
              >
                <PsychologyIcon fontSize="small" sx={{ mr: 0.75 }} />
                {t("cv.import.model.heavy")}
              </ToggleButton>
              <ToggleButton
                value="Workhorse"
                sx={{ textTransform: "none", px: 1.5 }}
              >
                <BoltIcon fontSize="small" sx={{ mr: 0.75 }} />
                {t("cv.import.model.workhorse")}
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>

          {/* URL Input */}
          <TextField
            label={t("cv.import.urlLabel")}
            size="small"
            fullWidth
            disabled={extracting}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://company.com/careers/senior-engineer"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <LinkIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              },
            }}
            helperText={t("cv.import.urlHelper")}
          />

          {/* Screenshot / File Dropzone */}
          <Paper
            variant="outlined"
            onDragOver={(e) => {
              e.preventDefault();
              if (!extracting) setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              if (!extracting && e.dataTransfer.files.length > 0) {
                addFiles(Array.from(e.dataTransfer.files));
              }
            }}
            sx={(theme) => ({
              p: 2.25,
              borderStyle: "dashed",
              borderWidth: 1.5,
              borderColor: dragActive
                ? "secondary.main"
                : alpha(theme.palette.text.secondary, 0.35),
              bgcolor: dragActive
                ? alpha(theme.palette.secondary.main, 0.08)
                : theme.palette.mode === "dark"
                  ? alpha(theme.palette.common.white, 0.025)
                  : alpha(theme.palette.common.black, 0.02),
              backgroundImage: "none",
              borderRadius: 2,
              transition: "border-color 0.15s ease, background-color 0.15s ease",
            })}
          >
            <Stack spacing={1.5} sx={{ alignItems: "center" }}>
              <Stack
                direction="row"
                spacing={1.25}
                sx={{
                  alignItems: "center",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  rowGap: 1,
                }}
              >
                <Button
                  component="label"
                  variant="outlined"
                  color="primary"
                  size="small"
                  startIcon={<CloudUploadIcon />}
                  disabled={extracting}
                  sx={{ textTransform: "none" }}
                >
                  {t("cv.import.upload")}
                  <input
                    hidden
                    type="file"
                    multiple
                    accept="image/*,.png,.jpg,.jpeg,.webp,.gif,.pdf,.txt,.zip"
                    onChange={(e) => {
                      if (e.target.files) {
                        addFiles(Array.from(e.target.files));
                      }
                      e.target.value = "";
                    }}
                  />
                </Button>
                <Chip
                  size="small"
                  icon={<ContentPasteIcon fontSize="small" />}
                  label={t("cv.import.pasteHint")}
                  variant="outlined"
                  sx={(theme) => ({
                    borderColor: alpha(theme.palette.text.secondary, 0.3),
                    color: "text.secondary",
                  })}
                />
              </Stack>

              <Typography variant="caption" color="text.secondary" align="center">
                {maxProfileImportFileSizeMb > 0
                  ? t("cv.import.dropzone.hintWithLimit", {
                      max: maxFileSizeLabel,
                    })
                  : t("cv.import.dropzone.hint")}
              </Typography>

              {attachments.length > 0 && (
                <Stack
                  direction="row"
                  spacing={1.25}
                  sx={{
                    width: "100%",
                    flexWrap: "wrap",
                    rowGap: 1.25,
                    pt: 0.5,
                  }}
                >
                  {attachments.map((att) =>
                    att.previewUrl ? (
                      <Paper
                        key={att.id}
                        variant="outlined"
                        sx={{
                          position: "relative",
                          width: 132,
                          overflow: "hidden",
                          borderRadius: 1.5,
                          bgcolor: "background.paper",
                        }}
                      >
                        <Box
                          component="img"
                          src={att.previewUrl}
                          alt={att.file.name}
                          sx={{
                            width: "100%",
                            height: 82,
                            objectFit: "cover",
                            display: "block",
                          }}
                        />
                        <Box sx={{ px: 0.75, py: 0.4 }}>
                          <Typography
                            variant="caption"
                            noWrap
                            sx={{ display: "block", fontSize: "0.7rem" }}
                          >
                            {att.file.name}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontSize: "0.66rem" }}
                          >
                            {formatBytes(att.file.size)}
                          </Typography>
                        </Box>
                        <Tooltip title={t("common.actions.remove")}>
                          <IconButton
                            size="small"
                            disabled={extracting}
                            onClick={() => handleRemoveAttachment(att.id)}
                            sx={(theme) => ({
                              position: "absolute",
                              top: 4,
                              right: 4,
                              p: 0.35,
                              bgcolor: alpha(theme.palette.common.black, 0.65),
                              color: "common.white",
                              "&:hover": {
                                bgcolor: alpha(theme.palette.common.black, 0.85),
                              },
                            })}
                          >
                            <CloseIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                        </Tooltip>
                      </Paper>
                    ) : (
                      <Chip
                        key={att.id}
                        icon={<DescriptionIcon fontSize="small" />}
                        label={`${att.file.name} (${formatBytes(att.file.size)})`}
                        onDelete={
                          extracting
                            ? undefined
                            : () => handleRemoveAttachment(att.id)
                        }
                      />
                    ),
                  )}
                </Stack>
              )}
            </Stack>
          </Paper>

          {/* Optional Pasted Listing Text */}
          <TextField
            label={t("cv.import.rawText")}
            size="small"
            fullWidth
            multiline
            minRows={3}
            maxRows={8}
            disabled={extracting}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={t("cv.import.rawTextPlaceholder")}
          />

          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 1.5 }}>
        <Button onClick={resetAndClose} disabled={extracting}>
          {t("common.actions.cancel")}
        </Button>
        <Button
          variant="contained"
          color="secondary"
          disabled={!canSubmit}
          onClick={() => void handleExtract()}
          startIcon={
            extracting ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <AutoAwesomeIcon />
            )
          }
        >
          {extracting
            ? t("cv.import.extracting", { model: modelSlot })
            : t("cv.import.extract", { model: modelSlot })}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ListingImportDialog;
