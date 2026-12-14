import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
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
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseFullscreenIcon from "@mui/icons-material/CloseFullscreen";
import CloseIcon from "@mui/icons-material/Close";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import PersonIcon from "@mui/icons-material/Person";
import PsychologyIcon from "@mui/icons-material/Psychology";
import SaveIcon from "@mui/icons-material/Save";
import SendIcon from "@mui/icons-material/Send";
import UndoIcon from "@mui/icons-material/Undo";
import { useEffect, useRef, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import {
  postSpacesBySpaceIdAiChatEditProfile,
  type AiChatEditProfileResponse,
  type AiSlot,
  type ProblemDetails,
  type SpaceProfileData,
} from "../api";
import ChatMarkdown from "./ChatMarkdown.tsx";

export interface SpaceDraftState {
  name: string;
  fullName: string;
  description: string;
  contactEmail: string;
  aiStyleGuidance: string;
  profile: SpaceProfileData;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  modelSlot?: AiSlot;
  modelUsed?: string;
  didModifyData?: boolean;
  changesSummary?: string[];
}

interface ProfileAiChatDrawerProps {
  open: boolean;
  onClose: () => void;
  spaceId: string;
  draft: SpaceDraftState;
  onApplyDraft: (next: SpaceDraftState) => void;
  onSaveDraft: () => Promise<void>;
  savingDraft: boolean;
}

const QUICK_PROMPT_KEYS = [
  "profile.aiChat.quickPrompts.tightenSummary",
  "profile.aiChat.quickPrompts.reviewProfile",
  "profile.aiChat.quickPrompts.dedupeSkills",
  "profile.aiChat.quickPrompts.draftStyleGuidance",
] as const;

export const ProfileAiChatDrawer = ({
  open,
  onClose,
  spaceId,
  draft,
  onApplyDraft,
  onSaveDraft,
  savingDraft,
}: ProfileAiChatDrawerProps) => {
  const { t } = useTranslation();
  const [modelSlot, setModelSlot] = useState<AiSlot>("Heavy");
  const [expanded, setExpanded] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>("");
  const [sending, setSending] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previousSnapshot, setPreviousSnapshot] =
    useState<SpaceDraftState | null>(null);
  const [hasUnsavedAiEdits, setHasUnsavedAiEdits] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const nextMsgIdRef = useRef<number>(1);
  const makeMsgId = (prefix: string) => `${prefix}-${nextMsgIdRef.current++}`;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const handleCopyMessage = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === msg.id ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: makeMsgId("u"),
      role: "user",
      content: trimmed,
    };

    const historyPayload = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput("");
    setSending(true);
    setError(null);

    try {
      const { data, error: apiError } =
        await postSpacesBySpaceIdAiChatEditProfile({
          path: { spaceId },
          body: {
            modelSlot,
            message: trimmed,
            history: historyPayload,
            name: draft.name,
            fullName: draft.fullName,
            description: draft.description || null,
            contactEmail: draft.contactEmail,
            profileData: draft.profile,
            aiStyleGuidance: draft.aiStyleGuidance,
          },
        });

      if (apiError || !data) {
        setError(
          (apiError as ProblemDetails)?.detail ??
            t("profile.aiChat.requestFailed", { model: modelSlot }),
        );
        return;
      }

      const res: AiChatEditProfileResponse = data;

      if (res.didModifyData) {
        setPreviousSnapshot(draft);
        setHasUnsavedAiEdits(true);
        const phones =
          res.profileData?.phones && res.profileData.phones.length > 0
            ? res.profileData.phones
            : res.profileData?.phone
              ? [res.profileData.phone]
              : [];

        onApplyDraft({
          name: res.name ?? draft.name,
          fullName: res.fullName ?? draft.fullName,
          description: res.description ?? "",
          contactEmail: res.contactEmail ?? draft.contactEmail,
          aiStyleGuidance: res.aiStyleGuidance ?? draft.aiStyleGuidance,
          profile: {
            ...draft.profile,
            ...(res.profileData ?? {}),
            phones,
            phone: phones[0] ?? "",
            experience: res.profileData?.experience ?? [],
            education: res.profileData?.education ?? [],
            skills: res.profileData?.skills ?? [],
            projects: res.profileData?.projects ?? [],
            languages: res.profileData?.languages ?? [],
            certifications: res.profileData?.certifications ?? [],
          },
        });
      }

      const assistantMsg: ChatMessage = {
        id: makeMsgId("a"),
        role: "assistant",
        content: res.reply ?? t("profile.aiChat.defaultReply"),
        modelSlot,
        modelUsed: res.modelUsed ?? modelSlot,
        didModifyData: Boolean(res.didModifyData),
        changesSummary: res.changesSummary ?? [],
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setSending(false);
    }
  };

  const handleUndo = () => {
    if (!previousSnapshot) return;
    onApplyDraft(previousSnapshot);
    setPreviousSnapshot(null);
    setMessages((prev) => [
      ...prev,
      {
        id: makeMsgId("sys"),
        role: "assistant",
        content: t("profile.aiChat.reverted"),
        didModifyData: false,
      },
    ]);
  };

  const handleSave = async () => {
    await onSaveDraft();
    setHasUnsavedAiEdits(false);
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          elevation: 0,
          sx: {
            width: expanded
              ? { xs: "100%", sm: "92vw", md: 860, lg: 960 }
              : { xs: "100%", sm: 580, md: 640 },
            maxWidth: "100vw",
            display: "flex",
            flexDirection: "column",
            height: "100%",
            bgcolor: "background.paper",
            backgroundImage: "none",
            borderLeft: 1,
            borderColor: "divider",
            transition: "width 0.2s ease",
          },
        },
      }}
    >
      {/* Header */}
      <Box sx={{ px: 2.5, py: 2, bgcolor: "background.paper" }}>
        <Stack spacing={1.5}>
          <Stack
            direction="row"
            spacing={1}
            sx={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
              <Avatar
                sx={(theme) => ({
                  width: 34,
                  height: 34,
                  bgcolor: alpha(theme.palette.secondary.main, 0.16),
                  color: "secondary.main",
                })}
              >
                <AutoAwesomeIcon fontSize="small" />
              </Avatar>
              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 700, lineHeight: 1.25 }}
                >
                  {t("profile.aiChat.title")}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {t("profile.aiChat.subtitle")}
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={0.5}>
              {messages.length > 0 && (
                <Tooltip title={t("profile.aiChat.clearChat")}>
                  <IconButton
                    size="small"
                    disabled={sending}
                    onClick={() => {
                      setMessages([]);
                      setError(null);
                    }}
                  >
                    <DeleteSweepIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip
                title={
                  expanded
                    ? t("profile.aiChat.compactWidth")
                    : t("profile.aiChat.expandWidth")
                }
              >
                <IconButton
                  size="small"
                  onClick={() => setExpanded((prev) => !prev)}
                  sx={{ display: { xs: "none", sm: "inline-flex" } }}
                >
                  {expanded ? (
                    <CloseFullscreenIcon fontSize="small" />
                  ) : (
                    <OpenInFullIcon fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>
              <Tooltip title={t("common.actions.close")}>
                <IconButton size="small" onClick={onClose}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>

          <Stack
            direction="row"
            spacing={1}
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              rowGap: 1,
            }}
          >
            <ToggleButtonGroup
              size="small"
              exclusive
              value={modelSlot}
              onChange={(_, val: AiSlot | null) => {
                if (val) setModelSlot(val);
              }}
            >
              <ToggleButton
                value="Heavy"
                sx={{ textTransform: "none", px: 1.5 }}
              >
                <PsychologyIcon fontSize="small" sx={{ mr: 0.75 }} />
                {t("profile.aiChat.heavyModel")}
              </ToggleButton>
              <ToggleButton
                value="Workhorse"
                sx={{ textTransform: "none", px: 1.5 }}
              >
                <BoltIcon fontSize="small" sx={{ mr: 0.75 }} />
                {t("profile.aiChat.workhorse")}
              </ToggleButton>
            </ToggleButtonGroup>

            <Stack direction="row" spacing={0.75}>
              {previousSnapshot && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<UndoIcon />}
                  onClick={handleUndo}
                  disabled={sending}
                  sx={{ textTransform: "none" }}
                >
                  {t("profile.aiChat.undoLastEdit")}
                </Button>
              )}
              {hasUnsavedAiEdits && (
                <Button
                  size="small"
                  variant="contained"
                  startIcon={
                    savingDraft ? (
                      <CircularProgress size={14} color="inherit" />
                    ) : (
                      <SaveIcon />
                    )
                  }
                  disabled={savingDraft}
                  onClick={() => void handleSave()}
                  sx={{ textTransform: "none" }}
                >
                  {t("profile.aiChat.saveProfile")}
                </Button>
              )}
            </Stack>
          </Stack>
        </Stack>
      </Box>

      <Divider />

      {/* Messages Area */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          px: { xs: 2, sm: 2.5 },
          py: 2.5,
          bgcolor: "background.default",
        }}
      >
        {messages.length === 0 && (
          <Stack spacing={2} sx={{ py: 1.5 }}>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: "background.paper",
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: "0.92rem",
                  lineHeight: 1.65,
                  color: "text.secondary",
                }}
              >
                <Trans
                  i18nKey="profile.aiChat.intro"
                  values={{ model: modelSlot }}
                  components={{
                    strong: (
                      <Box
                        component="strong"
                        sx={{ color: "text.primary", fontWeight: 600 }}
                      />
                    ),
                  }}
                />
              </Typography>
            </Paper>

            <Stack spacing={1}>
              <Typography
                variant="overline"
                sx={{ color: "text.secondary", letterSpacing: 0.8, px: 0.5 }}
              >
                {t("profile.aiChat.suggestedPrompts")}
              </Typography>
              {QUICK_PROMPT_KEYS.map((promptKey) => (
                <Button
                  key={promptKey}
                  variant="outlined"
                  disabled={sending}
                  onClick={() => void sendMessage(t(promptKey))}
                  sx={(theme) => ({
                    justifyContent: "flex-start",
                    textAlign: "left",
                    textTransform: "none",
                    fontWeight: 400,
                    fontSize: "0.89rem",
                    lineHeight: 1.45,
                    px: 1.75,
                    py: 1.15,
                    borderRadius: 2,
                    bgcolor: "background.paper",
                    borderColor: "divider",
                    color: "text.primary",
                    "&:hover": {
                      borderColor: "secondary.main",
                      bgcolor: alpha(theme.palette.secondary.main, 0.08),
                    },
                  })}
                >
                  {t(promptKey)}
                </Button>
              ))}
            </Stack>
          </Stack>
        )}

        <Stack spacing={2.25}>
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <Box
                key={msg.id}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: isUser ? "flex-end" : "flex-start",
                }}
              >
                <Paper
                  variant="outlined"
                  sx={(theme) => ({
                    p: 2,
                    width: isUser ? "auto" : "100%",
                    maxWidth: isUser ? "86%" : "100%",
                    borderRadius: 2.5,
                    bgcolor: isUser
                      ? theme.palette.mode === "dark"
                        ? alpha(theme.palette.primary.main, 0.16)
                        : alpha(theme.palette.primary.main, 0.09)
                      : "background.paper",
                    borderColor: isUser
                      ? alpha(theme.palette.primary.main, 0.35)
                      : "divider",
                    color: "text.primary",
                  })}
                >
                  <Stack spacing={1.25}>
                    {/* Message Header */}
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
                        spacing={0.85}
                        sx={{
                          alignItems: "center",
                          flexWrap: "wrap",
                          rowGap: 0.5,
                        }}
                      >
                        <Avatar
                          sx={(theme) => ({
                            width: 24,
                            height: 24,
                            bgcolor: isUser
                              ? alpha(theme.palette.primary.main, 0.22)
                              : alpha(theme.palette.secondary.main, 0.18),
                            color: isUser ? "primary.main" : "secondary.main",
                          })}
                        >
                          {isUser ? (
                            <PersonIcon sx={{ fontSize: 15 }} />
                          ) : msg.modelSlot === "Workhorse" ? (
                            <BoltIcon sx={{ fontSize: 15 }} />
                          ) : (
                            <PsychologyIcon sx={{ fontSize: 15 }} />
                          )}
                        </Avatar>

                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            color: "text.primary",
                          }}
                        >
                          {isUser
                            ? t("profile.aiChat.you")
                            : (msg.modelSlot ?? t("profile.aiChat.assistant"))}
                        </Typography>

                        {!isUser && msg.modelUsed && (
                          <Chip
                            size="small"
                            label={msg.modelUsed}
                            variant="outlined"
                            sx={{
                              height: 20,
                              fontSize: "0.72rem",
                              color: "text.secondary",
                              borderColor: "divider",
                            }}
                          />
                        )}

                        {!isUser && msg.didModifyData && (
                          <Chip
                            size="small"
                            color="success"
                            icon={<CheckCircleIcon sx={{ fontSize: 14 }} />}
                            label={t("profile.aiChat.profileUpdated")}
                            sx={{ height: 22, fontSize: "0.73rem" }}
                          />
                        )}
                      </Stack>

                      {!isUser && (
                        <Tooltip
                          title={
                            copiedId === msg.id
                              ? t("common.actions.copied")
                              : t("profile.aiChat.copyReply")
                          }
                        >
                          <IconButton
                            size="small"
                            onClick={() => void handleCopyMessage(msg)}
                            sx={{ color: "text.secondary", p: 0.5 }}
                          >
                            <ContentCopyIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>

                    {/* Message Body */}
                    {isUser ? (
                      <Typography
                        variant="body2"
                        sx={{
                          whiteSpace: "pre-wrap",
                          fontSize: "0.925rem",
                          lineHeight: 1.6,
                          color: "text.primary",
                          wordBreak: "break-word",
                        }}
                      >
                        {msg.content}
                      </Typography>
                    ) : (
                      <ChatMarkdown content={msg.content} />
                    )}

                    {/* Applied Changes Box */}
                    {msg.changesSummary && msg.changesSummary.length > 0 && (
                      <Box
                        sx={(theme) => ({
                          mt: 0.5,
                          p: 1.5,
                          borderRadius: 1.75,
                          bgcolor: alpha(theme.palette.success.main, 0.09),
                          border: "1px solid",
                          borderColor: alpha(theme.palette.success.main, 0.3),
                        })}
                      >
                        <Stack
                          direction="row"
                          spacing={0.75}
                          sx={{ alignItems: "center", mb: 0.75 }}
                        >
                          <CheckCircleIcon
                            color="success"
                            sx={{ fontSize: 16 }}
                          />
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 700,
                              fontSize: "0.78rem",
                              color: "success.main",
                              textTransform: "uppercase",
                              letterSpacing: 0.5,
                            }}
                          >
                            {t("profile.aiChat.changesApplied")}
                          </Typography>
                        </Stack>
                        <Box
                          component="ul"
                          sx={{
                            m: 0,
                            pl: 2.25,
                            display: "flex",
                            flexDirection: "column",
                            gap: 0.45,
                            "& li": {
                              fontSize: "0.84rem",
                              lineHeight: 1.5,
                              color: "text.primary",
                            },
                          }}
                        >
                          {msg.changesSummary.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </Box>
                      </Box>
                    )}
                  </Stack>
                </Paper>
              </Box>
            );
          })}

          {sending && (
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 2.5,
                bgcolor: "background.paper",
                borderColor: "divider",
              }}
            >
              <Stack
                direction="row"
                spacing={1.5}
                sx={{ alignItems: "center" }}
              >
                <CircularProgress size={18} color="secondary" />
                <Typography
                  variant="body2"
                  sx={{ fontSize: "0.9rem", color: "text.secondary" }}
                >
                  {t("profile.aiChat.analyzing", { model: modelSlot })}
                </Typography>
              </Stack>
            </Paper>
          )}
          <div ref={messagesEndRef} />
        </Stack>
      </Box>

      {error && (
        <Box sx={{ px: 2.5, py: 1, bgcolor: "background.paper" }}>
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        </Box>
      )}

      <Divider />

      {/* Composer */}
      <Box sx={{ px: 2.5, py: 1.75, bgcolor: "background.paper" }}>
        <Stack spacing={0.75}>
          <Stack direction="row" spacing={1} sx={{ alignItems: "flex-end" }}>
            <TextField
              size="small"
              fullWidth
              multiline
              minRows={1}
              maxRows={6}
              placeholder={t("profile.aiChat.inputPlaceholder", {
                model: modelSlot,
              })}
              value={input}
              disabled={sending}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              slotProps={{
                input: {
                  sx: {
                    fontSize: "0.925rem",
                    lineHeight: 1.55,
                    bgcolor: "background.default",
                  },
                },
              }}
            />
            <Button
              variant="contained"
              color="secondary"
              disabled={sending || !input.trim()}
              onClick={() => void sendMessage()}
              sx={{ minWidth: 46, height: 42, px: 1.5 }}
            >
              <SendIcon fontSize="small" />
            </Button>
          </Stack>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontSize: "0.74rem" }}
          >
            {t("profile.aiChat.composerHint")}
          </Typography>
        </Stack>
      </Box>
    </Drawer>
  );
};

export default ProfileAiChatDrawer;
