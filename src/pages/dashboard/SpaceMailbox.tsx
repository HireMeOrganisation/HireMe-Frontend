import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  List,
  ListItemButton,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/Delete";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import MarkEmailUnreadIcon from "@mui/icons-material/MarkEmailUnread";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import SyncIcon from "@mui/icons-material/Sync";
import WorkHistoryIcon from "@mui/icons-material/WorkHistory";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import {
  deleteSpacesBySpaceIdMailboxByEmailId,
  getSpacesBySpaceIdCvTracker,
  getSpacesBySpaceIdMailbox,
  getSpacesBySpaceIdMailboxByEmailId,
  patchSpacesBySpaceIdMailboxByEmailIdLinkApplication,
  patchSpacesBySpaceIdMailboxByEmailIdRead,
  postSpacesBySpaceIdMailboxSync,
  type CvApplicationDto,
  type ProblemDetails,
  type SpaceEmailDetailDto,
  type SpaceEmailSummaryDto,
} from "../../api";
import useSpaceStoreShallow from "../../stores/spaceState.ts";

export const SpaceMailbox = () => {
  const { spaceId } = useParams();
  const { t, i18n } = useTranslation();
  const [currentSpace] = useSpaceStoreShallow((state) => [state.currentSpace]);

  const [emails, setEmails] = useState<SpaceEmailSummaryDto[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [forwardingAddress, setForwardingAddress] = useState<string>("");
  const [contactEmail, setContactEmail] = useState<string>("");
  const [imapEnabled, setImapEnabled] = useState<boolean>(false);

  const [applications, setApplications] = useState<CvApplicationDto[]>([]);

  const [unreadOnly, setUnreadOnly] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [copiedAlias, setCopiedAlias] = useState<boolean>(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] =
    useState<SpaceEmailDetailDto | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"html" | "text">("html");
  const [updatingLink, setUpdatingLink] = useState<boolean>(false);

  const [feedback, setFeedback] = useState<{
    severity: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const fetchMailbox = async (opts?: {
    unread?: boolean;
    searchQuery?: string;
  }) => {
    if (!spaceId) return;
    setLoading(true);
    const useUnread = opts?.unread ?? unreadOnly;
    const useSearch = opts?.searchQuery ?? search;

    const { data, error } = await getSpacesBySpaceIdMailbox({
      path: { spaceId },
      query: {
        unreadOnly: useUnread,
        search: useSearch.trim() ? useSearch.trim() : undefined,
      },
    });

    if (error || !data) {
      setFeedback({
        severity: "error",
        message:
          (error as ProblemDetails)?.detail ?? t("mailbox.errors.loadMailbox"),
      });
      setLoading(false);
      return;
    }

    setEmails(data.emails ?? []);
    setUnreadCount(data.unreadCount ?? 0);
    setForwardingAddress(data.forwardingAddress ?? "");
    setContactEmail(data.contactEmail ?? "");
    setImapEnabled(Boolean(data.imapEnabled));
    setLoading(false);
  };

  useEffect(() => {
    if (!spaceId) return;
    let cancelled = false;
    (async () => {
      const [mailboxRes, appsRes] = await Promise.all([
        getSpacesBySpaceIdMailbox({
          path: { spaceId },
          query: { unreadOnly: false },
        }),
        getSpacesBySpaceIdCvTracker({
          path: { spaceId },
        }),
      ]);

      if (cancelled) return;

      if (mailboxRes.error || !mailboxRes.data) {
        setFeedback({
          severity: "error",
          message:
            (mailboxRes.error as ProblemDetails)?.detail ??
            i18n.t("mailbox.errors.loadMailbox"),
        });
      } else {
        setEmails(mailboxRes.data.emails ?? []);
        setUnreadCount(mailboxRes.data.unreadCount ?? 0);
        setForwardingAddress(mailboxRes.data.forwardingAddress ?? "");
        setContactEmail(mailboxRes.data.contactEmail ?? "");
        setImapEnabled(Boolean(mailboxRes.data.imapEnabled));
      }

      if (!appsRes.error && appsRes.data) {
        setApplications(appsRes.data);
      }

      setSelectedId(null);
      setSelectedDetail(null);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [spaceId, i18n]);

  const handleSelectEmail = async (email: SpaceEmailSummaryDto) => {
    if (!spaceId || !email.id) return;
    setSelectedId(email.id);
    setLoadingDetail(true);

    const { data, error } = await getSpacesBySpaceIdMailboxByEmailId({
      path: { spaceId, emailId: email.id },
    });

    if (error || !data) {
      setFeedback({
        severity: "error",
        message:
          (error as ProblemDetails)?.detail ?? t("mailbox.errors.loadEmail"),
      });
      setLoadingDetail(false);
      return;
    }

    setSelectedDetail(data);
    setViewMode(data.bodyHtml ? "html" : "text");

    if (!email.isRead) {
      setEmails((prev) =>
        prev.map((e) => (e.id === email.id ? { ...e, isRead: true } : e)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }

    setLoadingDetail(false);
  };

  const handleToggleRead = async () => {
    if (!spaceId || !selectedDetail?.id) return;
    const nextRead = !selectedDetail.isRead;

    const { data, error } = await patchSpacesBySpaceIdMailboxByEmailIdRead({
      path: { spaceId, emailId: selectedDetail.id },
      body: { isRead: nextRead },
    });

    if (error || !data) {
      setFeedback({
        severity: "error",
        message: t("mailbox.errors.updateRead"),
      });
      return;
    }

    setSelectedDetail((prev) => (prev ? { ...prev, isRead: nextRead } : prev));
    setEmails((prev) =>
      prev.map((e) => (e.id === data.id ? { ...e, isRead: nextRead } : e)),
    );
    setUnreadCount((prev) => Math.max(0, prev + (nextRead ? -1 : 1)));
  };

  const handleLinkApplication = async (nextAppId: string) => {
    if (!spaceId || !selectedDetail?.id) return;
    setUpdatingLink(true);
    try {
      const { data, error } =
        await patchSpacesBySpaceIdMailboxByEmailIdLinkApplication({
          path: { spaceId, emailId: selectedDetail.id },
          body: { cvApplicationId: nextAppId || null },
        });

      if (error || !data) {
        setFeedback({
          severity: "error",
          message:
            (error as ProblemDetails)?.detail ??
            t("mailbox.errors.linkApplication"),
        });
        return;
      }

      setSelectedDetail((prev) =>
        prev
          ? {
              ...prev,
              cvApplicationId: data.cvApplicationId,
              linkedEmployerName: data.linkedEmployerName,
              linkedJobTitle: data.linkedJobTitle,
            }
          : prev,
      );
      setEmails((prev) => prev.map((e) => (e.id === data.id ? data : e)));
    } finally {
      setUpdatingLink(false);
    }
  };

  const handleDeleteEmail = async () => {
    if (!spaceId || !selectedDetail?.id) return;
    const targetId = selectedDetail.id;
    const wasUnread = !selectedDetail.isRead;

    const { error } = await deleteSpacesBySpaceIdMailboxByEmailId({
      path: { spaceId, emailId: targetId },
    });

    if (error) {
      setFeedback({
        severity: "error",
        message:
          (error as ProblemDetails)?.detail ?? t("mailbox.errors.deleteEmail"),
      });
      return;
    }

    setEmails((prev) => prev.filter((e) => e.id !== targetId));
    if (wasUnread) setUnreadCount((prev) => Math.max(0, prev - 1));
    setSelectedId(null);
    setSelectedDetail(null);
  };

  const handleSyncNow = async () => {
    if (!spaceId) return;
    setSyncing(true);
    setFeedback(null);
    try {
      const { data, error } = await postSpacesBySpaceIdMailboxSync({
        path: { spaceId },
      });

      if (error || !data) {
        setFeedback({
          severity: "error",
          message:
            (error as ProblemDetails)?.detail ?? t("mailbox.errors.sync"),
        });
        return;
      }

      setFeedback({
        severity: data.enabled ? "info" : "error",
        message: data.message ?? t("mailbox.syncFinished"),
      });

      if (data.enabled) {
        await fetchMailbox();
      }
    } finally {
      setSyncing(false);
    }
  };

  const handleCopyForwarding = async () => {
    if (!forwardingAddress) return;
    try {
      await navigator.clipboard.writeText(forwardingAddress);
      setCopiedAlias(true);
      setTimeout(() => setCopiedAlias(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const spaceName =
    currentSpace?.id === spaceId ? currentSpace?.name : undefined;

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
        }}
      >
        <Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Typography variant="h4" component="h1">
              {spaceName
                ? t("mailbox.title.withSpace", { name: spaceName })
                : t("mailbox.title.default")}
            </Typography>
            {unreadCount > 0 && (
              <Chip
                size="small"
                color="primary"
                label={t("mailbox.unread", { count: unreadCount })}
              />
            )}
            <Chip
              size="small"
              variant="outlined"
              color={imapEnabled ? "success" : "warning"}
              label={
                imapEnabled ? t("mailbox.imap.on") : t("mailbox.imap.disabled")
              }
            />
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {t("mailbox.subtitle")}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshIcon />}
            disabled={loading}
            onClick={() => void fetchMailbox()}
          >
            {t("common.actions.refresh")}
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={
              syncing ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <SyncIcon />
              )
            }
            disabled={syncing}
            onClick={() => void handleSyncNow()}
          >
            {t("mailbox.actions.syncNow")}
          </Button>
        </Stack>
      </Stack>

      {/* Forwarding Banner */}
      <Alert severity={imapEnabled ? "info" : "warning"} variant="outlined">
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            width: "100%",
          }}
        >
          <Typography variant="caption">
            {t("mailbox.forwarding.lead")}{" "}
            <strong>
              {forwardingAddress || t("mailbox.forwarding.notConfigured")}
            </strong>
            {contactEmail ? (
              <>
                {" "}
                {t("mailbox.forwarding.fallbackMatch", {
                  email: contactEmail,
                })}
              </>
            ) : (
              "."
            )}
            {!imapEnabled && <> {t("mailbox.forwarding.imapHint")}</>}
          </Typography>
          {forwardingAddress && (
            <Button
              size="small"
              variant="text"
              startIcon={<ContentCopyIcon fontSize="small" />}
              onClick={() => void handleCopyForwarding()}
              sx={{ whiteSpace: "nowrap" }}
            >
              {copiedAlias
                ? t("common.actions.copied")
                : t("mailbox.actions.copyAlias")}
            </Button>
          )}
        </Stack>
      </Alert>

      {feedback && (
        <Alert severity={feedback.severity} onClose={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      {/* Search & Filter Row */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1}
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          void fetchMailbox();
        }}
        sx={{ alignItems: { xs: "stretch", sm: "center" } }}
      >
        <TextField
          size="small"
          fullWidth
          placeholder={t("mailbox.search.placeholder")}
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
        <Stack direction="row" spacing={0.75}>
          <Chip
            label={t("common.actions.all")}
            color={!unreadOnly ? "primary" : "default"}
            variant={!unreadOnly ? "filled" : "outlined"}
            onClick={() => {
              setUnreadOnly(false);
              void fetchMailbox({ unread: false });
            }}
          />
          <Chip
            label={t("mailbox.search.unread")}
            color={unreadOnly ? "primary" : "default"}
            variant={unreadOnly ? "filled" : "outlined"}
            onClick={() => {
              setUnreadOnly(true);
              void fetchMailbox({ unread: true });
            }}
          />
          <Button type="submit" variant="outlined" size="small">
            {t("common.actions.search")}
          </Button>
        </Stack>
      </Stack>

      {/* Split-Pane Inbox */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "340px 1fr" },
          gap: 1.5,
        }}
      >
        {/* Left Pane: Message List */}
        <Paper
          variant="outlined"
          sx={{ overflowY: "auto", minHeight: 0, height: "100%" }}
        >
          {loading && (
            <Stack
              direction="row"
              spacing={1}
              sx={{ py: 6, justifyContent: "center", alignItems: "center" }}
            >
              <CircularProgress size={22} />
              <Typography variant="body2" color="text.secondary">
                {t("mailbox.list.loading")}
              </Typography>
            </Stack>
          )}

          {!loading && emails.length === 0 && (
            <Box sx={{ p: 3, textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">
                {unreadOnly
                  ? t("mailbox.list.emptyUnread")
                  : t("mailbox.list.empty")}
              </Typography>
            </Box>
          )}

          {!loading && emails.length > 0 && (
            <List disablePadding>
              {emails.map((email, index) => {
                const isSelected = selectedId === email.id;
                const unread = !email.isRead;
                return (
                  <Box key={email.id}>
                    {index > 0 && <Divider />}
                    <ListItemButton
                      selected={isSelected}
                      onClick={() => void handleSelectEmail(email)}
                      sx={{
                        alignItems: "flex-start",
                        py: 1.25,
                        px: 1.5,
                      }}
                    >
                      <Stack spacing={0.5} sx={{ width: "100%", minWidth: 0 }}>
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{ fontWeight: unread ? 700 : 500 }}
                          >
                            {email.fromName || email.fromAddress}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ whiteSpace: "nowrap" }}
                          >
                            {email.receivedAt
                              ? new Intl.DateTimeFormat(i18n.language).format(
                                  new Date(email.receivedAt),
                                )
                              : ""}
                          </Typography>
                        </Stack>

                        <Typography
                          variant="body2"
                          noWrap
                          sx={{ fontWeight: unread ? 600 : 400 }}
                        >
                          {email.subject}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                          noWrap
                        >
                          {email.snippet || "—"}
                        </Typography>

                        {email.linkedEmployerName && (
                          <Box>
                            <Chip
                              size="small"
                              variant="outlined"
                              color="secondary"
                              icon={<WorkHistoryIcon />}
                              label={email.linkedEmployerName}
                            />
                          </Box>
                        )}
                      </Stack>
                    </ListItemButton>
                  </Box>
                );
              })}
            </List>
          )}
        </Paper>

        {/* Right Pane: Message Reader */}
        <Paper
          variant="outlined"
          sx={{
            minHeight: 0,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {loadingDetail && (
            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <CircularProgress size={24} />
              <Typography color="text.secondary">
                {t("mailbox.reader.loading")}
              </Typography>
            </Stack>
          )}

          {!loadingDetail && !selectedDetail && (
            <Stack
              sx={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                p: 4,
              }}
            >
              <Typography variant="body1" color="text.secondary">
                {t("mailbox.reader.selectPrompt")}
              </Typography>
            </Stack>
          )}

          {!loadingDetail && selectedDetail && (
            <>
              <Box sx={{ p: 2 }}>
                <Stack spacing={1.25}>
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {selectedDetail.subject}
                    </Typography>

                    <Stack direction="row" spacing={0.5}>
                      <Tooltip
                        title={
                          selectedDetail.isRead
                            ? t("mailbox.reader.markUnread")
                            : t("mailbox.reader.markRead")
                        }
                      >
                        <IconButton
                          size="small"
                          onClick={() => void handleToggleRead()}
                        >
                          {selectedDetail.isRead ? (
                            <MarkEmailUnreadIcon fontSize="small" />
                          ) : (
                            <MarkEmailReadIcon fontSize="small" />
                          )}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={t("mailbox.reader.delete")}>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => void handleDeleteEmail()}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Stack>

                  <Stack spacing={0.25}>
                    <Typography variant="body2">
                      <strong>{t("mailbox.reader.from")}:</strong>{" "}
                      {selectedDetail.fromName
                        ? `${selectedDetail.fromName} <${selectedDetail.fromAddress}>`
                        : selectedDetail.fromAddress}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      <strong>{t("mailbox.reader.to")}:</strong>{" "}
                      {selectedDetail.toAddress}
                      {selectedDetail.receivedAt
                        ? ` · ${new Intl.DateTimeFormat(i18n.language, {
                            dateStyle: "medium",
                            timeStyle: "short",
                          }).format(new Date(selectedDetail.receivedAt))}`
                        : ""}
                    </Typography>
                    {selectedDetail.matchedRecipient && (
                      <Typography variant="caption" color="text.secondary">
                        <strong>{t("mailbox.reader.routedVia")}:</strong>{" "}
                        {selectedDetail.matchedRecipient}
                      </Typography>
                    )}
                  </Stack>

                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1}
                    sx={{
                      justifyContent: "space-between",
                      alignItems: { xs: "stretch", sm: "center" },
                    }}
                  >
                    <FormControl size="small" sx={{ minWidth: 260 }}>
                      <InputLabel id="link-app-label">
                        {t("mailbox.reader.linkedApplication")}
                      </InputLabel>
                      <Select
                        labelId="link-app-label"
                        label={t("mailbox.reader.linkedApplication")}
                        disabled={updatingLink}
                        value={selectedDetail.cvApplicationId ?? ""}
                        onChange={(e) =>
                          void handleLinkApplication(e.target.value)
                        }
                      >
                        <MenuItem value="">
                          <em>{t("mailbox.reader.noneUnlinked")}</em>
                        </MenuItem>
                        {applications.map((app) => (
                          <MenuItem key={app.id} value={app.id ?? ""}>
                            {app.employerName} — {app.jobTitle}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    {selectedDetail.bodyHtml && (
                      <ToggleButtonGroup
                        size="small"
                        exclusive
                        value={viewMode}
                        onChange={(_, val: "html" | "text" | null) => {
                          if (val) setViewMode(val);
                        }}
                      >
                        <ToggleButton value="html">HTML</ToggleButton>
                        <ToggleButton value="text">
                          {t("mailbox.reader.plainText")}
                        </ToggleButton>
                      </ToggleButtonGroup>
                    )}
                  </Stack>
                </Stack>
              </Box>

              <Divider />

              <Box sx={{ flex: 1, minHeight: 0, overflow: "auto" }}>
                {viewMode === "html" && selectedDetail.bodyHtml ? (
                  <iframe
                    title={t("mailbox.reader.emailContentTitle")}
                    sandbox=""
                    srcDoc={selectedDetail.bodyHtml}
                    style={{
                      width: "100%",
                      height: "100%",
                      border: "none",
                      backgroundColor: "#ffffff",
                      display: "block",
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      p: 2,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      fontFamily: "inherit",
                    }}
                  >
                    <Typography variant="body2">
                      {selectedDetail.bodyText || t("mailbox.reader.emptyBody")}
                    </Typography>
                  </Box>
                )}
              </Box>
            </>
          )}
        </Paper>
      </Box>
    </Box>
  );
};

export default SpaceMailbox;
