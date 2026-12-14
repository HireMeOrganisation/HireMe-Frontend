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
import {
  getAdminConfigGet,
  postAdminConfigUpdateAuth,
  type AppConfigurationDto,
} from "../../api";
import AiModelSlotCard from "../../components/AiModelSlotCard.tsx";
import usePageStoreShallow from "../../stores/pageState.ts";

export const AppConfiguration = () => {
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
  const [enableDirectAiProfileChat, setEnableDirectAiProfileChat] =
    useState<boolean>(true);
  const [maxProfileImportFileSizeMb, setMaxProfileImportFileSizeMb] =
    useState<number>(25);
  const [savingAuth, setSavingAuth] = useState<boolean>(false);
  const [authFeedback, setAuthFeedback] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await getAdminConfigGet();
      if (cancelled) return;

      if (error || !data) {
        setLoadError("Failed to load application configuration.");
        setLoading(false);
        return;
      }

      setConfig(data);
      setEnableRegistration(Boolean(data.auth?.enableUserRegistration));
      setEnableLogin(Boolean(data.auth?.enableUserLogin));
      setEnableTurnstile(Boolean(data.auth?.enableTurnstile));
      setEnablePasswordReset(Boolean(data.auth?.enablePasswordReset));
      setEnableDirectAiProfileChat(
        Boolean(data.auth?.enableDirectAiProfileChat),
      );
      setMaxProfileImportFileSizeMb(data.auth?.maxProfileImportFileSizeMb ?? 25);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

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
          enableDirectAiProfileChat,
          maxProfileImportFileSizeMb,
        },
      });

      if (error || !data) {
        setAuthFeedback({
          severity: "error",
          message: "Failed to save settings.",
        });
        return;
      }

      setEnableDirectAiProfileChat(
        Boolean(data.enableDirectAiProfileChat ?? enableDirectAiProfileChat),
      );
      setMaxProfileImportFileSizeMb(data.maxProfileImportFileSizeMb ?? maxProfileImportFileSizeMb);
      await fetchPublicSettings();
      setAuthFeedback({
        severity: "success",
        message: "General & security settings saved.",
      });
    } finally {
      setSavingAuth(false);
    }
  };

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h4" component="h1">
          App Configuration
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage authentication controls and AI model providers. API keys are
          configured in backend <code>appsettings*.json</code>.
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
          label="General & Security"
        />
        <Tab
          icon={<PsychologyIcon fontSize="small" />}
          iconPosition="start"
          label="AI Models"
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
            Loading configuration...
          </Typography>
        </Stack>
      )}

      {loadError && <Alert severity="error">{loadError}</Alert>}

      {!loading && config && tab === 0 && (
        <Card variant="outlined" sx={{ maxWidth: 640 }}>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">Authentication & Access</Typography>
              <Divider />

              <FormControlLabel
                control={
                  <Switch
                    checked={enableLogin}
                    onChange={(e) => setEnableLogin(e.target.checked)}
                  />
                }
                label="Enable User Login"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={enableRegistration}
                    onChange={(e) => setEnableRegistration(e.target.checked)}
                  />
                }
                label="Enable New User Registration"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={enablePasswordReset}
                    onChange={(e) => setEnablePasswordReset(e.target.checked)}
                  />
                }
                label="Enable Password Reset Emails"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={enableTurnstile}
                    onChange={(e) => setEnableTurnstile(e.target.checked)}
                  />
                }
                label="Require Cloudflare Turnstile Verification"
              />

              <Divider />

              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                AI & Uploads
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
                label="Enable Direct AI Profile Chat (Space Data)"
              />

              <TextField
                label="Max Profile Import File Size (MB)"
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
                helperText="Maximum size per uploaded PDF, TXT, or ZIP file in Space Data AI Import (0 = unlimited)."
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
                    savingAuth ? <CircularProgress size={16} /> : <SaveIcon />
                  }
                >
                  Save Settings
                </Button>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      )}

      {!loading && config && tab === 1 && (
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 6 }}>
            <AiModelSlotCard
              slot="Heavy"
              title="Heavy Model"
              description="Handles complex planning: CV tailoring blueprints, visual style direction, and profile structuring."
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
              title="Workhorse Model"
              description="Handles fast execution: generating tailored CV HTML/CSS from the Heavy model's blueprint."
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
