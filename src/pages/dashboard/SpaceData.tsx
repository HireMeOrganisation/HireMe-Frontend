import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  Stack,
  Tab,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import BoltIcon from "@mui/icons-material/Bolt";
import BuildIcon from "@mui/icons-material/Build";
import ChatIcon from "@mui/icons-material/Chat";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/Delete";
import DescriptionIcon from "@mui/icons-material/Description";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import PsychologyIcon from "@mui/icons-material/Psychology";
import SaveIcon from "@mui/icons-material/Save";
import SchoolIcon from "@mui/icons-material/School";
import WorkIcon from "@mui/icons-material/Work";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router";
import { Trans, useTranslation } from "react-i18next";
import {
  deleteSpacesBySpaceIdPhoto,
  getSpacesBySpaceId,
  putSpacesBySpaceIdData,
  type AiAssistProfileResponse,
  type AiSlot,
  type CertificationItem,
  type EducationItem,
  type LanguageItem,
  type ProblemDetails,
  type ProjectItem,
  type SpaceDetailDto,
  type SpaceProfileData,
  type WorkExperienceItem,
} from "../../api";
import { client } from "../../api/client.gen";
import ProfileAiChatDrawer, {
  type SpaceDraftState,
} from "../../components/ProfileAiChatDrawer.tsx";
import useSpaceStoreShallow from "../../stores/spaceState.ts";
import usePageStoreShallow from "../../stores/pageState.ts";

const emptyProfile = (): SpaceProfileData => ({
  headline: "",
  phone: "",
  phones: [],
  location: "",
  website: "",
  linkedIn: "",
  gitHub: "",
  summary: "",
  experience: [],
  education: [],
  skills: [],
  projects: [],
  languages: [],
  certifications: [],
  additionalNotes: "",
});

const hydrateProfile = (raw?: SpaceProfileData | null): SpaceProfileData => {
  const base = { ...emptyProfile(), ...(raw ?? {}) };
  const phones =
    base.phones && base.phones.length > 0
      ? base.phones.filter((p) => Boolean(p?.trim()))
      : base.phone?.trim()
        ? [base.phone.trim()]
        : [];
  return {
    ...base,
    phones,
    phone: phones[0] ?? "",
    experience: base.experience ?? [],
    education: base.education ?? [],
    skills: base.skills ?? [],
    projects: base.projects ?? [],
    languages: base.languages ?? [],
    certifications: base.certifications ?? [],
  };
};

const ROLE_KEYS = {
  Mod: "common.roles.mod",
  Owner: "common.roles.owner",
  Op: "common.roles.op",
  None: "common.actions.none",
} as const;

export const SpaceData = () => {
  const { spaceId } = useParams();
  const { t, i18n } = useTranslation();
  const [setCurrentSpace] = useSpaceStoreShallow((state) => [
    state.setCurrentSpace,
  ]);
  const [maxProfileImportFileSizeMb, enableDirectAiProfileChat] =
    usePageStoreShallow((state) => [
      state.maxProfileImportFileSizeMb,
      state.enableDirectAiProfileChat,
    ]);

  const [tab, setTab] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [space, setSpace] = useState<SpaceDetailDto | null>(null);

  // Editable fields
  const [name, setName] = useState<string>("");
  const [fullName, setFullName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [contactEmail, setContactEmail] = useState<string>("");
  const [aiStyleGuidance, setAiStyleGuidance] = useState<string>("");
  const [profile, setProfile] = useState<SpaceProfileData>(emptyProfile());

  const [phoneInput, setPhoneInput] = useState<string>("");
  const [skillInput, setSkillInput] = useState<string>("");
  const [copiedAlias, setCopiedAlias] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState<boolean>(false);
  const [deletingPhoto, setDeletingPhoto] = useState<boolean>(false);
  const photoUrlRef = useRef<string | null>(null);
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [assistOpen, setAssistOpen] = useState<boolean>(false);
  const [assistModelSlot, setAssistModelSlot] = useState<AiSlot>("Heavy");
  const [assistFiles, setAssistFiles] = useState<File[]>([]);
  const [rawCvText, setRawCvText] = useState<string>("");
  const [desiredStyleNotes, setDesiredStyleNotes] = useState<string>("");
  const [runningAssist, setRunningAssist] = useState<boolean>(false);
  const [assistError, setAssistError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!spaceId) return;
    let cancelled = false;
    (async () => {
      const { data, error } = await getSpacesBySpaceId({
        path: { spaceId },
      });
      if (cancelled) return;

      if (error || !data) {
        setLoadError(
          (error as ProblemDetails)?.detail ??
            i18n.t("profile.feedback.loadError"),
        );
        setLoading(false);
        return;
      }

      setSpace(data);
      setCurrentSpace(data);
      setName(data.name ?? "");
      setFullName(data.fullName ?? "");
      setDescription(data.description ?? "");
      setContactEmail(data.contactEmail ?? "");
      setAiStyleGuidance(data.aiStyleGuidance ?? "");
      setProfile(hydrateProfile(data.profileData));
      setLoading(false);

      if (data.hasPhoto) {
        try {
          const resp = await client.instance.get<Blob>(
            `/Spaces/${spaceId}/Photo`,
            { responseType: "blob" },
          );
          if (!cancelled) {
            const nextUrl = URL.createObjectURL(resp.data);
            if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
            photoUrlRef.current = nextUrl;
            setPhotoUrl(nextUrl);
          }
        } catch {
          if (!cancelled) setPhotoUrl(null);
        }
      } else {
        if (photoUrlRef.current) {
          URL.revokeObjectURL(photoUrlRef.current);
          photoUrlRef.current = null;
        }
        setPhotoUrl(null);
      }
    })();
    return () => {
      cancelled = true;
      if (photoUrlRef.current) {
        URL.revokeObjectURL(photoUrlRef.current);
        photoUrlRef.current = null;
      }
    };
  }, [spaceId, setCurrentSpace, i18n]);

  const handleUploadPhoto = async (file: File) => {
    if (!spaceId) return;
    if (maxProfileImportFileSizeMb > 0) {
      const maxBytes = maxProfileImportFileSizeMb * 1024 * 1024;
      if (file.size > maxBytes) {
        setFeedback({
          severity: "error",
          message: t("profile.feedback.photoTooLarge", {
            max: maxProfileImportFileSizeMb,
          }),
        });
        return;
      }
    }

    setUploadingPhoto(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      await client.instance.post(`/Spaces/${spaceId}/Photo`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const nextUrl = URL.createObjectURL(file);
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = nextUrl;
      setPhotoUrl(nextUrl);
      setSpace((prev) => {
        const updated = prev ? { ...prev, hasPhoto: true } : prev;
        if (updated) setCurrentSpace(updated);
        return updated;
      });
      setFeedback({
        severity: "success",
        message: t("profile.feedback.photoUploaded"),
      });
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: ProblemDetails } })?.response?.data
          ?.detail ?? t("profile.feedback.photoUploadFailed");
      setFeedback({ severity: "error", message: detail });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDeletePhoto = async () => {
    if (!spaceId) return;
    setDeletingPhoto(true);
    setFeedback(null);
    try {
      const { error } = await deleteSpacesBySpaceIdPhoto({ path: { spaceId } });
      if (error) {
        setFeedback({
          severity: "error",
          message:
            (error as ProblemDetails)?.detail ??
            t("profile.feedback.photoRemoveFailed"),
        });
        return;
      }

      if (photoUrlRef.current) {
        URL.revokeObjectURL(photoUrlRef.current);
        photoUrlRef.current = null;
      }
      setPhotoUrl(null);
      setSpace((prev) => {
        const updated = prev ? { ...prev, hasPhoto: false } : prev;
        if (updated) setCurrentSpace(updated);
        return updated;
      });
      setFeedback({
        severity: "success",
        message: t("profile.feedback.photoRemoved"),
      });
    } finally {
      setDeletingPhoto(false);
    }
  };

  const handleSave = async () => {
    if (!spaceId) return;
    setSaving(true);
    setFeedback(null);
    try {
      const { data, error } = await putSpacesBySpaceIdData({
        path: { spaceId },
        body: {
          name: name.trim(),
          fullName: fullName.trim(),
          description: description.trim() || null,
          contactEmail: contactEmail.trim(),
          profileData: profile,
          aiStyleGuidance,
        },
      });

      if (error || !data) {
        setFeedback({
          severity: "error",
          message:
            (error as ProblemDetails)?.detail ?? t("profile.feedback.saveError"),
        });
        return;
      }

      setSpace(data);
      setCurrentSpace(data);
      setFeedback({
        severity: "success",
        message: t("profile.feedback.saved"),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSelectAssistFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const incoming = Array.from(fileList);
    if (maxProfileImportFileSizeMb > 0) {
      const maxBytes = maxProfileImportFileSizeMb * 1024 * 1024;
      const oversized = incoming.find((f) => f.size > maxBytes);
      if (oversized) {
        setAssistError(
          t("profile.feedback.fileTooLarge", {
            name: oversized.name,
            max: maxProfileImportFileSizeMb,
          }),
        );
        return;
      }
    }
    setAssistError(null);
    setAssistFiles((prev) => {
      const merged = [...prev];
      for (const f of incoming) {
        if (
          !merged.some(
            (existing) => existing.name === f.name && existing.size === f.size,
          )
        ) {
          merged.push(f);
        }
      }
      return merged;
    });
  };

  const handleRemoveAssistFile = (index: number) => {
    setAssistFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) {
      return t("profile.fileSize.bytes", { value: bytes });
    }
    const formatter = new Intl.NumberFormat(i18n.language, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    if (bytes < 1024 * 1024) {
      return t("common.units.kb", { value: formatter.format(bytes / 1024) });
    }
    return t("common.units.mb", {
      value: formatter.format(bytes / (1024 * 1024)),
    });
  };

  const handleRunAiAssist = async () => {
    if (!spaceId || (assistFiles.length === 0 && !rawCvText.trim())) return;
    setRunningAssist(true);
    setAssistError(null);
    try {
      const formData = new FormData();
      formData.append("modelSlot", assistModelSlot);
      for (const file of assistFiles) {
        formData.append("files", file);
      }
      if (rawCvText.trim()) {
        formData.append("rawCvText", rawCvText.trim());
      }
      if (desiredStyleNotes.trim()) {
        formData.append("desiredStyleNotes", desiredStyleNotes.trim());
      }

      const response = await client.instance.post<AiAssistProfileResponse>(
        `/Spaces/${spaceId}/AiAssistProfileFromFiles`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      const data = response.data;
      if (data.profileData) {
        setProfile(hydrateProfile(data.profileData));
      }
      if (data.aiStyleGuidance) {
        setAiStyleGuidance(data.aiStyleGuidance);
      }

      const importedCount = assistFiles.length;
      setAssistOpen(false);
      setAssistFiles([]);
      setRawCvText("");
      setDesiredStyleNotes("");
      setFeedback({
        severity: "success",
        message:
          importedCount > 0
            ? t("profile.feedback.aiSuccessWithFiles", {
                count: importedCount,
                model: assistModelSlot,
                save: t("profile.actions.saveProfileData"),
              })
            : t("profile.feedback.aiSuccess", {
                model: assistModelSlot,
                save: t("profile.actions.saveProfileData"),
              }),
      });
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: ProblemDetails } })?.response?.data
          ?.detail ??
        t("profile.feedback.parseError", { model: assistModelSlot });
      setAssistError(detail);
    } finally {
      setRunningAssist(false);
    }
  };

  const handleApplyChatDraft = (next: SpaceDraftState) => {
    setName(next.name);
    setFullName(next.fullName);
    setDescription(next.description);
    setContactEmail(next.contactEmail);
    setAiStyleGuidance(next.aiStyleGuidance);
    setProfile(hydrateProfile(next.profile));
  };

  const handleAddPhone = () => {
    const cleaned = phoneInput.trim();
    if (!cleaned) return;
    setProfile((prev) => {
      const existing = prev.phones ?? [];
      if (existing.some((p) => p.toLowerCase() === cleaned.toLowerCase())) {
        return prev;
      }
      const nextPhones = [...existing, cleaned];
      return {
        ...prev,
        phones: nextPhones,
        phone: nextPhones[0] ?? "",
      };
    });
    setPhoneInput("");
  };

  const handleRemovePhone = (phoneToRemove: string) => {
    setProfile((prev) => {
      const nextPhones = (prev.phones ?? []).filter((p) => p !== phoneToRemove);
      return {
        ...prev,
        phones: nextPhones,
        phone: nextPhones[0] ?? "",
      };
    });
  };

  const handleCopyAlias = async () => {
    if (!space?.forwardingAddress) return;
    try {
      await navigator.clipboard.writeText(space.forwardingAddress);
      setCopiedAlias(true);
      setTimeout(() => setCopiedAlias(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  // Profile list mutators
  const updateExperience = (
    idx: number,
    patch: Partial<WorkExperienceItem>,
  ) => {
    setProfile((prev) => ({
      ...prev,
      experience: (prev.experience ?? []).map((item, i) =>
        i === idx ? { ...item, ...patch } : item,
      ),
    }));
  };

  const addExperience = () => {
    setProfile((prev) => ({
      ...prev,
      experience: [
        ...(prev.experience ?? []),
        {
          company: "",
          role: "",
          location: "",
          startDate: "",
          endDate: "",
          isCurrent: false,
          description: "",
          highlights: [],
        },
      ],
    }));
  };

  const removeExperience = (idx: number) => {
    setProfile((prev) => ({
      ...prev,
      experience: (prev.experience ?? []).filter((_, i) => i !== idx),
    }));
  };

  const updateEducation = (idx: number, patch: Partial<EducationItem>) => {
    setProfile((prev) => ({
      ...prev,
      education: (prev.education ?? []).map((item, i) =>
        i === idx ? { ...item, ...patch } : item,
      ),
    }));
  };

  const addEducation = () => {
    setProfile((prev) => ({
      ...prev,
      education: [
        ...(prev.education ?? []),
        {
          institution: "",
          degree: "",
          fieldOfStudy: "",
          startDate: "",
          endDate: "",
          details: "",
        },
      ],
    }));
  };

  const removeEducation = (idx: number) => {
    setProfile((prev) => ({
      ...prev,
      education: (prev.education ?? []).filter((_, i) => i !== idx),
    }));
  };

  const updateCertification = (
    idx: number,
    patch: Partial<CertificationItem>,
  ) => {
    setProfile((prev) => ({
      ...prev,
      certifications: (prev.certifications ?? []).map((item, i) =>
        i === idx ? { ...item, ...patch } : item,
      ),
    }));
  };

  const addCertification = () => {
    setProfile((prev) => ({
      ...prev,
      certifications: [
        ...(prev.certifications ?? []),
        { name: "", issuer: "", date: "" },
      ],
    }));
  };

  const removeCertification = (idx: number) => {
    setProfile((prev) => ({
      ...prev,
      certifications: (prev.certifications ?? []).filter((_, i) => i !== idx),
    }));
  };

  const handleAddSkills = () => {
    const newSkills = skillInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (newSkills.length === 0) return;

    setProfile((prev) => {
      const existing = prev.skills ?? [];
      const merged = [...existing];
      for (const skill of newSkills) {
        if (!merged.some((s) => s.toLowerCase() === skill.toLowerCase())) {
          merged.push(skill);
        }
      }
      return { ...prev, skills: merged };
    });
    setSkillInput("");
  };

  const removeSkill = (skillToRemove: string) => {
    setProfile((prev) => ({
      ...prev,
      skills: (prev.skills ?? []).filter((s) => s !== skillToRemove),
    }));
  };

  const updateProject = (idx: number, patch: Partial<ProjectItem>) => {
    setProfile((prev) => ({
      ...prev,
      projects: (prev.projects ?? []).map((item, i) =>
        i === idx ? { ...item, ...patch } : item,
      ),
    }));
  };

  const addProject = () => {
    setProfile((prev) => ({
      ...prev,
      projects: [
        ...(prev.projects ?? []),
        { name: "", url: "", technologies: "", description: "" },
      ],
    }));
  };

  const removeProject = (idx: number) => {
    setProfile((prev) => ({
      ...prev,
      projects: (prev.projects ?? []).filter((_, i) => i !== idx),
    }));
  };

  const updateLanguage = (idx: number, patch: Partial<LanguageItem>) => {
    setProfile((prev) => ({
      ...prev,
      languages: (prev.languages ?? []).map((item, i) =>
        i === idx ? { ...item, ...patch } : item,
      ),
    }));
  };

  const addLanguage = () => {
    setProfile((prev) => ({
      ...prev,
      languages: [...(prev.languages ?? []), { name: "", proficiency: "" }],
    }));
  };

  const removeLanguage = (idx: number) => {
    setProfile((prev) => ({
      ...prev,
      languages: (prev.languages ?? []).filter((_, i) => i !== idx),
    }));
  };

  if (loading) {
    return (
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ py: 6, justifyContent: "center", alignItems: "center" }}
      >
        <CircularProgress size={24} />
        <Typography color="text.secondary">{t("profile.loading")}</Typography>
      </Stack>
    );
  }

  if (loadError || !space) {
    return (
      <Alert severity="error">
        {loadError ?? t("profile.feedback.spaceNotFound")}
      </Alert>
    );
  }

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
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Typography variant="h4" component="h1">
              {t("profile.header.title", { name: space.name ?? "" })}
            </Typography>
            <Chip
              size="small"
              color={
                space.currentUserRole === "Owner"
                  ? "primary"
                  : space.currentUserRole === "Op"
                    ? "secondary"
                    : "info"
              }
              label={
                space.currentUserRole
                  ? t(ROLE_KEYS[space.currentUserRole])
                  : undefined
              }
            />
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {t("profile.header.subtitle")}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", rowGap: 1 }}>
          {enableDirectAiProfileChat && (
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<ChatIcon />}
              onClick={() => setChatOpen(true)}
            >
              {t("profile.actions.aiChatEditor")}
            </Button>
          )}
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<AutoAwesomeIcon />}
            onClick={() => {
              setAssistError(null);
              setAssistOpen(true);
            }}
          >
            {t("profile.actions.aiImport")}
          </Button>
          <Button
            variant="contained"
            startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />}
            disabled={saving}
            onClick={() => void handleSave()}
          >
            {t("profile.actions.saveProfileData")}
          </Button>
        </Stack>
      </Stack>

      {feedback && (
        <Alert severity={feedback.severity} onClose={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      <Tabs
        value={tab}
        onChange={(_, next: number) => setTab(next)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Tab
          icon={<PersonIcon fontSize="small" />}
          iconPosition="start"
          label={t("profile.tabs.basics")}
        />
        <Tab
          icon={<WorkIcon fontSize="small" />}
          iconPosition="start"
          label={t("profile.tabs.experience", {
            count: (profile.experience ?? []).length,
          })}
        />
        <Tab
          icon={<SchoolIcon fontSize="small" />}
          iconPosition="start"
          label={t("profile.tabs.education", {
            count:
              (profile.education ?? []).length +
              (profile.certifications ?? []).length,
          })}
        />
        <Tab
          icon={<BuildIcon fontSize="small" />}
          iconPosition="start"
          label={t("profile.tabs.skills", {
            count: (profile.skills ?? []).length,
          })}
        />
        <Tab
          icon={<AutoAwesomeIcon fontSize="small" />}
          iconPosition="start"
          label={t("profile.tabs.aiStyle")}
        />
      </Tabs>

      {/* Tab 0: Basics & Mailbox */}
      {tab === 0 && (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Card variant="outlined">
              <CardContent>
                <Stack spacing={2}>
                  <Typography variant="h6">
                    {t("profile.basics.identity.title")}
                  </Typography>
                  <Divider />

                  <TextField
                    label={t("profile.basics.identity.spaceName")}
                    required
                    size="small"
                    fullWidth
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <TextField
                    label={t("profile.basics.identity.fullName")}
                    required
                    size="small"
                    fullWidth
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                  <TextField
                    label={t("profile.basics.identity.description")}
                    size="small"
                    fullWidth
                    multiline
                    minRows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                  <TextField
                    label={t("profile.basics.identity.contactEmail")}
                    type="email"
                    size="small"
                    fullWidth
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    helperText={t("profile.basics.identity.contactEmailHelper")}
                  />

                  <TextField
                    label={t("profile.basics.identity.forwardingAddress")}
                    size="small"
                    fullWidth
                    value={
                      space.forwardingAddress ||
                      t("profile.basics.identity.forwardingFallback")
                    }
                    slotProps={{
                      input: {
                        readOnly: true,
                        endAdornment: space.forwardingAddress ? (
                          <InputAdornment position="end">
                            <Tooltip
                              title={
                                copiedAlias
                                  ? t("common.actions.copied")
                                  : t("profile.basics.identity.copyForwarding")
                              }
                            >
                              <IconButton
                                size="small"
                                onClick={() => void handleCopyAlias()}
                                edge="end"
                              >
                                <ContentCopyIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </InputAdornment>
                        ) : undefined,
                      },
                    }}
                    helperText={t(
                      "profile.basics.identity.forwardingHelper",
                    )}
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, lg: 6 }}>
            <Card variant="outlined">
              <CardContent>
                <Stack spacing={2}>
                  <Typography variant="h6">
                    {t("profile.basics.contact.title")}
                  </Typography>
                  <Divider />

                  {/* Candidate CV Portrait Photo */}
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    sx={{ alignItems: { xs: "flex-start", sm: "center" } }}
                  >
                    <Avatar
                      src={photoUrl ?? undefined}
                      alt={fullName || name}
                      sx={{ width: 72, height: 72, flexShrink: 0 }}
                    >
                      <PersonIcon fontSize="large" />
                    </Avatar>
                    <Stack spacing={0.75} sx={{ flex: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {t("profile.basics.contact.photoTitle")}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {t("profile.basics.contact.photoHint")}
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", rowGap: 0.75 }}>
                        <Button
                          component="label"
                          size="small"
                          variant="outlined"
                          startIcon={
                            uploadingPhoto ? (
                              <CircularProgress size={14} />
                            ) : (
                              <PhotoCameraIcon fontSize="small" />
                            )
                          }
                          disabled={uploadingPhoto || deletingPhoto}
                        >
                          {photoUrl
                            ? t("profile.basics.contact.changePhoto")
                            : t("profile.basics.contact.uploadPhoto")}
                          <input
                            hidden
                            type="file"
                            accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void handleUploadPhoto(file);
                              e.target.value = "";
                            }}
                          />
                        </Button>
                        {photoUrl && (
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={
                              deletingPhoto ? (
                                <CircularProgress size={14} color="inherit" />
                              ) : (
                                <DeleteIcon fontSize="small" />
                              )
                            }
                            disabled={uploadingPhoto || deletingPhoto}
                            onClick={() => void handleDeletePhoto()}
                          >
                            {t("common.actions.remove")}
                          </Button>
                        )}
                      </Stack>
                    </Stack>
                  </Stack>

                  <TextField
                    label={t("profile.basics.contact.headline")}
                    size="small"
                    fullWidth
                    value={profile.headline ?? ""}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, headline: e.target.value }))
                    }
                    placeholder={t(
                      "profile.basics.contact.headlinePlaceholder",
                    )}
                  />

                  <Stack spacing={1}>
                    <Stack direction="row" spacing={1}>
                      <TextField
                        label={t("profile.basics.contact.phoneLabel")}
                        size="small"
                        fullWidth
                        placeholder={t(
                          "profile.basics.contact.phonePlaceholder",
                        )}
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddPhone();
                          }
                        }}
                      />
                      <Button
                        variant="outlined"
                        startIcon={<AddIcon />}
                        onClick={handleAddPhone}
                        sx={{ whiteSpace: "nowrap" }}
                      >
                        {t("common.actions.add")}
                      </Button>
                    </Stack>
                    {(profile.phones ?? []).length > 0 && (
                      <Stack
                        direction="row"
                        spacing={0.75}
                        sx={{ flexWrap: "wrap", rowGap: 0.75 }}
                      >
                        {(profile.phones ?? []).map((phoneNum) => (
                          <Chip
                            key={phoneNum}
                            size="small"
                            icon={<PhoneIcon fontSize="small" />}
                            label={phoneNum}
                            onDelete={() => handleRemovePhone(phoneNum)}
                          />
                        ))}
                      </Stack>
                    )}
                  </Stack>

                  <TextField
                    label={t("profile.basics.contact.location")}
                    size="small"
                    fullWidth
                    value={profile.location ?? ""}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, location: e.target.value }))
                    }
                    placeholder={t(
                      "profile.basics.contact.locationPlaceholder",
                    )}
                  />

                  <TextField
                    label={t("profile.basics.contact.website")}
                    size="small"
                    fullWidth
                    value={profile.website ?? ""}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, website: e.target.value }))
                    }
                  />

                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label={t("profile.basics.contact.linkedIn")}
                        size="small"
                        fullWidth
                        value={profile.linkedIn ?? ""}
                        onChange={(e) =>
                          setProfile((p) => ({ ...p, linkedIn: e.target.value }))
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label={t("profile.basics.contact.gitHub")}
                        size="small"
                        fullWidth
                        value={profile.gitHub ?? ""}
                        onChange={(e) =>
                          setProfile((p) => ({ ...p, gitHub: e.target.value }))
                        }
                      />
                    </Grid>
                  </Grid>

                  <TextField
                    label={t("profile.basics.contact.summary")}
                    size="small"
                    fullWidth
                    multiline
                    minRows={4}
                    value={profile.summary ?? ""}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, summary: e.target.value }))
                    }
                    placeholder={t(
                      "profile.basics.contact.summaryPlaceholder",
                    )}
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Tab 1: Work Experience */}
      {tab === 1 && (
        <Stack spacing={2}>
          <Stack
            direction="row"
            sx={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <Typography variant="h6">
              {t("profile.experience.title")}
            </Typography>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={addExperience}
            >
              {t("profile.experience.add")}
            </Button>
          </Stack>

          {(profile.experience ?? []).length === 0 && (
            <Alert severity="info">
              {t("profile.experience.empty", {
                add: t("profile.experience.add"),
              })}
            </Alert>
          )}

          {(profile.experience ?? []).map((exp, idx) => (
            <Card key={idx} variant="outlined">
              <CardContent>
                <Stack spacing={1.5}>
                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {exp.role || exp.company
                        ? t("profile.experience.itemTitle", {
                            role:
                              exp.role || t("profile.experience.roleFallback"),
                            company:
                              exp.company ||
                              t("profile.experience.companyFallback"),
                          })
                        : t("profile.experience.positionItem", {
                            index: idx + 1,
                          })}
                    </Typography>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => removeExperience(idx)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>

                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        label={t("profile.experience.fields.company")}
                        size="small"
                        fullWidth
                        value={exp.company ?? ""}
                        onChange={(e) =>
                          updateExperience(idx, { company: e.target.value })
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        label={t("profile.experience.fields.role")}
                        size="small"
                        fullWidth
                        value={exp.role ?? ""}
                        onChange={(e) =>
                          updateExperience(idx, { role: e.target.value })
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        label={t("profile.experience.fields.location")}
                        size="small"
                        fullWidth
                        value={exp.location ?? ""}
                        onChange={(e) =>
                          updateExperience(idx, { location: e.target.value })
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        label={t("profile.experience.fields.startDate")}
                        size="small"
                        fullWidth
                        placeholder={t(
                          "profile.experience.fields.startPlaceholder",
                        )}
                        value={exp.startDate ?? ""}
                        onChange={(e) =>
                          updateExperience(idx, { startDate: e.target.value })
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        label={t("profile.experience.fields.endDate")}
                        size="small"
                        fullWidth
                        disabled={Boolean(exp.isCurrent)}
                        placeholder={
                          exp.isCurrent
                            ? t("profile.experience.fields.present")
                            : t("profile.experience.fields.endPlaceholder")
                        }
                        value={
                          exp.isCurrent
                            ? t("profile.experience.fields.present")
                            : (exp.endDate ?? "")
                        }
                        onChange={(e) =>
                          updateExperience(idx, { endDate: e.target.value })
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={Boolean(exp.isCurrent)}
                            onChange={(e) =>
                              updateExperience(idx, {
                                isCurrent: e.target.checked,
                                endDate: e.target.checked ? "" : exp.endDate,
                              })
                            }
                          />
                        }
                        label={t("profile.experience.fields.currentRole")}
                      />
                    </Grid>
                  </Grid>

                  <TextField
                    label={t("profile.experience.fields.overview")}
                    size="small"
                    fullWidth
                    multiline
                    minRows={2}
                    value={exp.description ?? ""}
                    onChange={(e) =>
                      updateExperience(idx, { description: e.target.value })
                    }
                  />

                  <TextField
                    label={t("profile.experience.fields.highlights")}
                    size="small"
                    fullWidth
                    multiline
                    minRows={3}
                    value={(exp.highlights ?? []).join("\n")}
                    onChange={(e) =>
                      updateExperience(idx, {
                        highlights: e.target.value.split("\n"),
                      })
                    }
                    placeholder={t(
                      "profile.experience.fields.highlightsPlaceholder",
                    )}
                  />
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {/* Tab 2: Education & Certifications */}
      {tab === 2 && (
        <Stack spacing={3}>
          <Stack spacing={1.5}>
            <Stack
              direction="row"
              sx={{ justifyContent: "space-between", alignItems: "center" }}
            >
              <Typography variant="h6">
                {t("profile.education.title")}
              </Typography>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addEducation}
              >
                {t("profile.education.add")}
              </Button>
            </Stack>

            {(profile.education ?? []).map((edu, idx) => (
              <Card key={idx} variant="outlined">
                <CardContent>
                  <Stack spacing={1.5}>
                    <Stack
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {edu.institution ||
                          t("profile.education.item", { index: idx + 1 })}
                      </Typography>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => removeEducation(idx)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                    <Grid container spacing={1.5}>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                          label={t("profile.education.fields.institution")}
                          size="small"
                          fullWidth
                          value={edu.institution ?? ""}
                          onChange={(e) =>
                            updateEducation(idx, {
                              institution: e.target.value,
                            })
                          }
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                          label={t("profile.education.fields.degree")}
                          size="small"
                          fullWidth
                          placeholder={t(
                            "profile.education.fields.degreePlaceholder",
                          )}
                          value={edu.degree ?? ""}
                          onChange={(e) =>
                            updateEducation(idx, { degree: e.target.value })
                          }
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                          label={t("profile.education.fields.fieldOfStudy")}
                          size="small"
                          fullWidth
                          value={edu.fieldOfStudy ?? ""}
                          onChange={(e) =>
                            updateEducation(idx, {
                              fieldOfStudy: e.target.value,
                            })
                          }
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 3 }}>
                        <TextField
                          label={t("profile.education.fields.startDate")}
                          size="small"
                          fullWidth
                          value={edu.startDate ?? ""}
                          onChange={(e) =>
                            updateEducation(idx, { startDate: e.target.value })
                          }
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 3 }}>
                        <TextField
                          label={t("profile.education.fields.endDate")}
                          size="small"
                          fullWidth
                          value={edu.endDate ?? ""}
                          onChange={(e) =>
                            updateEducation(idx, { endDate: e.target.value })
                          }
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          label={t("profile.education.fields.details")}
                          size="small"
                          fullWidth
                          value={edu.details ?? ""}
                          onChange={(e) =>
                            updateEducation(idx, { details: e.target.value })
                          }
                        />
                      </Grid>
                    </Grid>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>

          <Divider />

          <Stack spacing={1.5}>
            <Stack
              direction="row"
              sx={{ justifyContent: "space-between", alignItems: "center" }}
            >
              <Typography variant="h6">
                {t("profile.certifications.title")}
              </Typography>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addCertification}
              >
                {t("profile.certifications.add")}
              </Button>
            </Stack>

            {(profile.certifications ?? []).map((cert, idx) => (
              <Card key={idx} variant="outlined">
                <CardContent>
                  <Grid container spacing={1.5} sx={{ alignItems: "center" }}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        label={t("profile.certifications.fields.name")}
                        size="small"
                        fullWidth
                        value={cert.name ?? ""}
                        onChange={(e) =>
                          updateCertification(idx, { name: e.target.value })
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        label={t("profile.certifications.fields.issuer")}
                        size="small"
                        fullWidth
                        value={cert.issuer ?? ""}
                        onChange={(e) =>
                          updateCertification(idx, { issuer: e.target.value })
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 10, sm: 3 }}>
                      <TextField
                        label={t("profile.certifications.fields.date")}
                        size="small"
                        fullWidth
                        value={cert.date ?? ""}
                        onChange={(e) =>
                          updateCertification(idx, { date: e.target.value })
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 2, sm: 1 }}>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => removeCertification(idx)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Stack>
      )}

      {/* Tab 3: Skills, Projects & Languages */}
      {tab === 3 && (
        <Stack spacing={3}>
          <Card variant="outlined">
            <CardContent>
              <Stack spacing={1.5}>
                <Typography variant="h6">{t("profile.skills.title")}</Typography>
                <Stack direction="row" spacing={1}>
                  <TextField
                    size="small"
                    fullWidth
                    placeholder={t("profile.skills.placeholder")}
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSkills();
                      }
                    }}
                  />
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={handleAddSkills}
                  >
                    {t("common.actions.add")}
                  </Button>
                </Stack>
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{ flexWrap: "wrap", rowGap: 1 }}
                >
                  {(profile.skills ?? []).map((skill) => (
                    <Chip
                      key={skill}
                      label={skill}
                      onDelete={() => removeSkill(skill)}
                    />
                  ))}
                </Stack>
              </Stack>
            </CardContent>
          </Card>

          <Stack spacing={1.5}>
            <Stack
              direction="row"
              sx={{ justifyContent: "space-between", alignItems: "center" }}
            >
              <Typography variant="h6">
                {t("profile.projects.title")}
              </Typography>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addProject}
              >
                {t("profile.projects.add")}
              </Button>
            </Stack>

            {(profile.projects ?? []).map((proj, idx) => (
              <Card key={idx} variant="outlined">
                <CardContent>
                  <Stack spacing={1.5}>
                    <Stack
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {proj.name ||
                          t("profile.projects.item", { index: idx + 1 })}
                      </Typography>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => removeProject(idx)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                    <Grid container spacing={1.5}>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                          label={t("profile.projects.fields.name")}
                          size="small"
                          fullWidth
                          value={proj.name ?? ""}
                          onChange={(e) =>
                            updateProject(idx, { name: e.target.value })
                          }
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                          label={t("profile.projects.fields.url")}
                          size="small"
                          fullWidth
                          value={proj.url ?? ""}
                          onChange={(e) =>
                            updateProject(idx, { url: e.target.value })
                          }
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                          label={t("profile.projects.fields.technologies")}
                          size="small"
                          fullWidth
                          value={proj.technologies ?? ""}
                          onChange={(e) =>
                            updateProject(idx, { technologies: e.target.value })
                          }
                        />
                      </Grid>
                    </Grid>
                    <TextField
                      label={t("profile.projects.fields.description")}
                      size="small"
                      fullWidth
                      multiline
                      minRows={2}
                      value={proj.description ?? ""}
                      onChange={(e) =>
                        updateProject(idx, { description: e.target.value })
                      }
                    />
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>

          <Stack spacing={1.5}>
            <Stack
              direction="row"
              sx={{ justifyContent: "space-between", alignItems: "center" }}
            >
              <Typography variant="h6">
                {t("profile.languages.title")}
              </Typography>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addLanguage}
              >
                {t("profile.languages.add")}
              </Button>
            </Stack>

            {(profile.languages ?? []).map((lang, idx) => (
              <Card key={idx} variant="outlined">
                <CardContent>
                  <Grid container spacing={1.5} sx={{ alignItems: "center" }}>
                    <Grid size={{ xs: 12, sm: 5 }}>
                      <TextField
                        label={t("common.language")}
                        size="small"
                        fullWidth
                        value={lang.name ?? ""}
                        onChange={(e) =>
                          updateLanguage(idx, { name: e.target.value })
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 10, sm: 6 }}>
                      <TextField
                        label={t("profile.languages.proficiency")}
                        size="small"
                        fullWidth
                        placeholder={t(
                          "profile.languages.proficiencyPlaceholder",
                        )}
                        value={lang.proficiency ?? ""}
                        onChange={(e) =>
                          updateLanguage(idx, { proficiency: e.target.value })
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 2, sm: 1 }}>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => removeLanguage(idx)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Stack>
      )}

      {/* Tab 4: AI Style & Notes */}
      {tab === 4 && (
        <Card variant="outlined">
          <CardContent>
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="h6">
                  {t("profile.aiStyle.title")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("profile.aiStyle.description")}
                </Typography>
              </Box>
              <Divider />

              <TextField
                label={t("profile.aiStyle.guidance")}
                fullWidth
                multiline
                minRows={5}
                value={aiStyleGuidance}
                onChange={(e) => setAiStyleGuidance(e.target.value)}
                placeholder={t("profile.aiStyle.guidancePlaceholder")}
              />

              <TextField
                label={t("profile.aiStyle.notes")}
                fullWidth
                multiline
                minRows={5}
                value={profile.additionalNotes ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, additionalNotes: e.target.value }))
                }
                placeholder={t("profile.aiStyle.notesPlaceholder")}
              />
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* AI Profile Import / Assist Dialog */}
      <Dialog
        open={assistOpen}
        onClose={() => !runningAssist && setAssistOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>{t("profile.aiImport.title")}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              <Trans i18nKey="profile.aiImport.description" />
            </Typography>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ alignItems: { xs: "flex-start", sm: "center" } }}
            >
              <Typography variant="subtitle2">
                {t("profile.aiImport.modelLabel")}
              </Typography>
              <ToggleButtonGroup
                size="small"
                exclusive
                disabled={runningAssist}
                value={assistModelSlot}
                onChange={(_, val: AiSlot | null) => {
                  if (val) setAssistModelSlot(val);
                }}
              >
                <ToggleButton value="Heavy">
                  <PsychologyIcon fontSize="small" sx={{ mr: 0.5 }} />
                  {t("profile.aiImport.heavyModel")}
                </ToggleButton>
                <ToggleButton value="Workhorse">
                  <BoltIcon fontSize="small" sx={{ mr: 0.5 }} />
                  {t("profile.aiImport.workhorseModel")}
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>

            {assistError && <Alert severity="error">{assistError}</Alert>}

            <Box
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleSelectAssistFiles(e.dataTransfer.files);
              }}
              sx={{
                border: "2px dashed",
                borderColor: "divider",
                borderRadius: 1.5,
                p: 2.5,
                textAlign: "center",
              }}
            >
              <Stack spacing={1} sx={{ alignItems: "center" }}>
                <CloudUploadIcon color="action" fontSize="large" />
                <Typography variant="body2">
                  {t("profile.aiImport.dropzone")}
                </Typography>
                <Button
                  component="label"
                  variant="outlined"
                  size="small"
                  disabled={runningAssist}
                >
                  {t("profile.aiImport.chooseFiles")}
                  <input
                    hidden
                    type="file"
                    multiple
                    accept=".pdf,.txt,.md,.markdown,.csv,.json,.html,.htm,.zip"
                    onChange={(e) => {
                      handleSelectAssistFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </Button>
                <Typography variant="caption" color="text.secondary">
                  {maxProfileImportFileSizeMb > 0
                    ? t("profile.aiImport.maxSize", {
                        max: maxProfileImportFileSizeMb,
                      })
                    : t("profile.aiImport.noLimit")}{" "}
                  · {t("profile.aiImport.zipHint")}
                </Typography>
              </Stack>
            </Box>

            {assistFiles.length > 0 && (
              <Stack
                direction="row"
                spacing={0.75}
                sx={{ flexWrap: "wrap", rowGap: 1 }}
              >
                {assistFiles.map((file, idx) => (
                  <Chip
                    key={`${file.name}-${file.size}`}
                    icon={<DescriptionIcon />}
                    label={t("profile.aiImport.fileMeta", {
                      name: file.name,
                      size: formatBytes(file.size),
                    })}
                    onDelete={
                      runningAssist
                        ? undefined
                        : () => handleRemoveAssistFile(idx)
                    }
                  />
                ))}
              </Stack>
            )}

            <TextField
              label={t("profile.aiImport.rawText")}
              fullWidth
              multiline
              minRows={5}
              value={rawCvText}
              onChange={(e) => setRawCvText(e.target.value)}
              placeholder={t("profile.aiImport.rawTextPlaceholder")}
            />
            <TextField
              label={t("profile.aiImport.styleNotes")}
              fullWidth
              size="small"
              multiline
              minRows={2}
              value={desiredStyleNotes}
              onChange={(e) => setDesiredStyleNotes(e.target.value)}
              placeholder={t("profile.aiImport.styleNotesPlaceholder")}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setAssistOpen(false)}
            disabled={runningAssist}
          >
            {t("common.actions.cancel")}
          </Button>
          <Button
            variant="contained"
            color="secondary"
            startIcon={
              runningAssist ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <AutoAwesomeIcon />
              )
            }
            disabled={
              runningAssist || (assistFiles.length === 0 && !rawCvText.trim())
            }
            onClick={() => void handleRunAiAssist()}
          >
            {runningAssist
              ? t("profile.aiImport.analyzing", { model: assistModelSlot })
              : t("profile.aiImport.parseAndFill", { model: assistModelSlot })}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Direct AI Chat Editor Drawer */}
      {spaceId && enableDirectAiProfileChat && (
        <ProfileAiChatDrawer
          open={enableDirectAiProfileChat && chatOpen}
          onClose={() => setChatOpen(false)}
          spaceId={spaceId}
          draft={{
            name,
            fullName,
            description,
            contactEmail,
            aiStyleGuidance,
            profile,
          }}
          onApplyDraft={handleApplyChatDraft}
          onSaveDraft={handleSave}
          savingDraft={saving}
        />
      )}
    </Stack>
  );
};

export default SpaceData;
