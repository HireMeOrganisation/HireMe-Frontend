import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  FormControlLabel,
  Grid,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import PsychologyIcon from "@mui/icons-material/Psychology";
import SaveIcon from "@mui/icons-material/Save";
import SecurityIcon from "@mui/icons-material/Security";
import { useEffect, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import {
  getAdminConfigGet,
  postAdminConfigUpdateAuth,
  type AppConfigurationDto,
  getAppGetVersion,
} from "../../api";
import AiModelSlotCard from "../../components/AiModelSlotCard.tsx";
import usePageStoreShallow from "../../stores/pageState.ts";

export const AppConfiguration = () => {
  const { t, i18n } = useTranslation();
  const [tab, setTab] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [config, setConfig] = useState<AppConfigurationDto | null>(null);

  const [fetchPublicSettings] = usePageStoreShallow((state) => [
    state.fetchPublicSettings,
  ]);

  // Auth form state
  const [enableRegistration, setEnableRegistration] = useState<boolean>(true);
  const [enableLogin, setEnableLogin] = useState<boolean>(true);
  const [enableTurnstile, setEnableTurnstile] = useState<boolean>(true);
  const [enablePasswordReset, setEnablePasswordReset] = useState<boolean>(true);
  const [enableInviteOnly, setEnableInviteOnly] = useState<boolean>(false);
  const [inviteOnlyCode, setInviteOnlyCode] = useState<string>("");
  const [enableDirectAiProfileChat, setEnableDirectAiProfileChat] =
    useState<boolean>(true);
  const [maxProfileImportFileSizeMb, setMaxProfileImportFileSizeMb] =
    useState<number>(25);
  const [savingAuth, setSavingAuth] = useState<boolean>(false);
  const [authFeedback, setAuthFeedback] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);
  const [version, setVersion] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await getAppGetVersion();
      if (cancelled) return;
      if (error || !data) {
        setVersion("N/A");
        return;
      }
      setVersion(data);
    })();
    (async () => {
      const { data, error } = await getAdminConfigGet();
      if (cancelled) return;

      if (error || !data) {
        setLoadError(i18n.t("appConfig.feedback.loadFailed"));
        setLoading(false);
        return;
      }

      setConfig(data);
      setEnableRegistration(Boolean(data.auth?.enableUserRegistration));
      setEnableLogin(Boolean(data.auth?.enableUserLogin));
      setEnableTurnstile(Boolean(data.auth?.enableTurnstile));
      setEnablePasswordReset(Boolean(data.auth?.enablePasswordReset));
      setEnableInviteOnly(Boolean(data.auth?.enableInviteOnly));
      setInviteOnlyCode(data.auth?.inviteOnlyCode ?? "");
      setEnableDirectAiProfileChat(
        Boolean(data.auth?.enableDirectAiProfileChat),
      );
      setMaxProfileImportFileSizeMb(
        data.auth?.maxProfileImportFileSizeMb ?? 25,
      );
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [i18n]);

  const handleSaveAuth = async () => {
    setSavingAuth(true);
    setAuthFeedback(null);
    try {
      const { data, error } = await postAdminConfigUpdateAuth({
        body: {
          enableUserRegistration: enableRegistration,
          enableUserLogin: enableLogin,
          enableTurnstile,
          enablePasswordReset,
          enableInviteOnly,
          inviteOnlyCode: inviteOnlyCode.trim(),
          enableDirectAiProfileChat,
          maxProfileImportFileSizeMb,
        },
      });

      if (error || !data) {
        setAuthFeedback({
          severity: "error",
          message: t("appConfig.feedback.saveFailed"),
        });
        return;
      }

      setEnableDirectAiProfileChat(
        Boolean(data.enableDirectAiProfileChat ?? enableDirectAiProfileChat),
      );
      setEnableInviteOnly(Boolean(data.enableInviteOnly ?? enableInviteOnly));
      setInviteOnlyCode(data.inviteOnlyCode ?? inviteOnlyCode);
      setMaxProfileImportFileSizeMb(
        data.maxProfileImportFileSizeMb ?? maxProfileImportFileSizeMb,
      );
      await fetchPublicSettings();
      setAuthFeedback({
        severity: "success",
        message: t("appConfig.feedback.saved"),
      });
    } finally {
      setSavingAuth(false);
    }
  };

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h4" component="h1">
          {t("appConfig.title")}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          <Trans i18nKey="appConfig.subtitle" components={{ code: <code /> }} />
        </Typography>
      </Box>

      <Tabs
        value={tab}
        onChange={(_, next: number) => setTab(next)}
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Tab
          icon={<SecurityIcon fontSize="small" />}
          iconPosition="start"
          label={t("appConfig.tabs.general")}
        />
        <Tab
          icon={<PsychologyIcon fontSize="small" />}
          iconPosition="start"
          label={t("appConfig.tabs.aiModels")}
        />
      </Tabs>

      {loading && (
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ py: 4, alignItems: "center" }}
        >
          <CircularProgress size={22} />
          <Typography color="text.secondary">
            {t("appConfig.loading")}
          </Typography>
        </Stack>
      )}

      {loadError && <Alert severity="error">{loadError}</Alert>}

      {!loading && config && tab === 0 && (
        <>
          <Grid container spacing={2}>
            <Card variant="outlined" sx={{ maxWidth: 640, width: "100%" }}>
              <CardContent>
                <Stack spacing={2}>
                  <Typography variant="h6">
                    {t("appConfig.general.title")}
                  </Typography>
                  <Divider />

                  <FormControlLabel
                    control={
                      <Switch
                        checked={enableLogin}
                        onChange={(e) => setEnableLogin(e.target.checked)}
                      />
                    }
                    label={t("appConfig.general.enableLogin")}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={enableRegistration}
                        onChange={(e) =>
                          setEnableRegistration(e.target.checked)
                        }
                      />
                    }
                    label={t("appConfig.general.enableRegistration")}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={enablePasswordReset}
                        onChange={(e) =>
                          setEnablePasswordReset(e.target.checked)
                        }
                      />
                    }
                    label={t("appConfig.general.enablePasswordReset")}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={enableTurnstile}
                        onChange={(e) => setEnableTurnstile(e.target.checked)}
                      />
                    }
                    label={t("appConfig.general.enableTurnstile")}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={enableInviteOnly}
                        onChange={(e) => setEnableInviteOnly(e.target.checked)}
                      />
                    }
                    label={t("appConfig.general.enableInviteOnly")}
                  />

                  <TextField
                    label={t("appConfig.general.inviteOnlyCode")}
                    size="small"
                    fullWidth
                    value={inviteOnlyCode}
                    onChange={(e) => setInviteOnlyCode(e.target.value)}
                    error={enableInviteOnly && !inviteOnlyCode.trim()}
                    slotProps={{
                      htmlInput: {
                        autoComplete: "off",
                        spellCheck: false,
                      },
                    }}
                    helperText={
                      enableInviteOnly && !inviteOnlyCode.trim()
                        ? t("appConfig.general.inviteOnlyCodeMissing")
                        : t("appConfig.general.inviteOnlyCodeHelper")
                    }
                  />

                  <Divider />

                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {t("appConfig.general.aiUploads")}
                  </Typography>

                  <FormControlLabel
                    control={
                      <Switch
                        checked={enableDirectAiProfileChat}
                        onChange={(e) =>
                          setEnableDirectAiProfileChat(e.target.checked)
                        }
                      />
                    }
                    label={t("appConfig.general.enableDirectAiChat")}
                  />

                  <TextField
                    label={t("appConfig.general.maxFileSize")}
                    type="number"
                    size="small"
                    fullWidth
                    value={maxProfileImportFileSizeMb}
                    onChange={(e) => {
                      const parsed = Number(e.target.value);
                      setMaxProfileImportFileSizeMb(
                        Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
                      );
                    }}
                    slotProps={{ htmlInput: { min: 0 } }}
                    helperText={t("appConfig.general.maxFileSizeHelper")}
                  />

                  {authFeedback && (
                    <Alert
                      severity={authFeedback.severity}
                      onClose={() => setAuthFeedback(null)}
                    >
                      {authFeedback.message}
                    </Alert>
                  )}

                  <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                    <Button
                      variant="contained"
                      onClick={handleSaveAuth}
                      disabled={savingAuth}
                      startIcon={
                        savingAuth ? (
                          <CircularProgress size={16} />
                        ) : (
                          <SaveIcon />
                        )
                      }
                    >
                      {t("appConfig.save")}
                    </Button>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
            <Card variant="outlined" sx={{ maxWidth: 640, maxHeight: 180 }}>
              <CardContent>
                <Stack spacing={2}>
                  <Typography variant="h6">
                    {t("appConfig.general.titleAppVer")}
                  </Typography>
                  <Divider />
                  <Typography variant="body1">
                    Frontend: {__APP_VERSION__ ?? "N/A"}
                  </Typography>
                  <Typography variant="body1">
                    Backend: {version ?? "N/A"}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </>
      )}

      {!loading && config && tab === 1 && (
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 6 }}>
            <AiModelSlotCard
              slot="Heavy"
              title={t("appConfig.slots.heavyTitle")}
              description={t("appConfig.slots.heavyDescription")}
              initialConfig={config.heavyAi ?? {}}
              onSaved={(updated) =>
                setConfig((prev) =>
                  prev ? { ...prev, heavyAi: updated } : prev,
                )
              }
            />
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            <AiModelSlotCard
              slot="Workhorse"
              title={t("appConfig.slots.workhorseTitle")}
              description={t("appConfig.slots.workhorseDescription")}
              initialConfig={config.workhorseAi ?? {}}
              onSaved={(updated) =>
                setConfig((prev) =>
                  prev ? { ...prev, workhorseAi: updated } : prev,
                )
              }
            />
          </Grid>
        </Grid>
      )}
    </Stack>
  );
};

export default AppConfiguration;
