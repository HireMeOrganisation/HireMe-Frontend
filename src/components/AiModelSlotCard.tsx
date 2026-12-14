import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import KeyIcon from "@mui/icons-material/Key";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import RefreshIcon from "@mui/icons-material/Refresh";
import SaveIcon from "@mui/icons-material/Save";
import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import {
  postAdminConfigFetchAiModels,
  postAdminConfigTestAiSlot,
  postAdminConfigUpdateAiSlot,
  type AiConnectionTestResult,
  type AiModelOption,
  type AiProviderType,
  type AiSlot,
  type AiSlotConfigDto,
  type AiWireFormat,
} from "../api";

const DEFAULT_OPENAI_URL = "https://api.openai.com/v1";
const DEFAULT_OPENCODE_URL = "https://opencode.ai/inference/go/v1";
const LEGACY_OPENCODE_URL = "https://opencode.ai/zen/go/v1";

const REASONING_EFFORT_LEVELS = [
  { value: "", labelKey: "aiModel.effort.default" },
  { value: "none", labelKey: "aiModel.effort.none" },
  { value: "low", labelKey: "aiModel.effort.low" },
  { value: "medium", labelKey: "aiModel.effort.medium" },
  { value: "high", labelKey: "aiModel.effort.high" },
  { value: "xhigh", labelKey: "aiModel.effort.xhigh" },
  { value: "max", labelKey: "aiModel.effort.max" },
] as const;

interface AiModelSlotCardProps {
  slot: AiSlot;
  title: string;
  description: string;
  initialConfig: AiSlotConfigDto;
  onSaved: (updated: AiSlotConfigDto) => void;
}

export const AiModelSlotCard = ({
  slot,
  title,
  description,
  initialConfig,
  onSaved,
}: AiModelSlotCardProps) => {
  const { t } = useTranslation();
  const [provider, setProvider] = useState<AiProviderType>(
    initialConfig.provider ?? "OpenAiCompatible",
  );
  const [baseUrl, setBaseUrl] = useState<string>(
    initialConfig.baseUrl ?? DEFAULT_OPENAI_URL,
  );
  const [model, setModel] = useState<string>(initialConfig.model ?? "");
  const [wireFormat, setWireFormat] = useState<AiWireFormat>(
    initialConfig.wireFormat ?? "OpenAi",
  );
  const [executablePath, setExecutablePath] = useState<string>(
    initialConfig.executablePath ?? "agy",
  );
  const [effort, setEffort] = useState<string>(initialConfig.effort ?? "");
  const [agent, setAgent] = useState<string>(initialConfig.agent ?? "");
  const [timeoutSeconds, setTimeoutSeconds] = useState<number>(
    initialConfig.timeoutSeconds ?? (slot === "Heavy" ? 180 : 120),
  );
  const [temperature, setTemperature] = useState<number>(
    initialConfig.temperature ?? (slot === "Heavy" ? 0.4 : 0.5),
  );
  const [maxTokens, setMaxTokens] = useState<number>(
    initialConfig.maxTokens ?? (slot === "Heavy" ? 4096 : 8192),
  );

  const [availableModels, setAvailableModels] = useState<AiModelOption[]>([]);
  const [fetchingModels, setFetchingModels] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [fetchSuccessNote, setFetchSuccessNote] = useState<string | null>(null);

  const [testing, setTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<AiConnectionTestResult | null>(
    null,
  );

  const [saving, setSaving] = useState<boolean>(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);

  const handleProviderChange = (nextProvider: AiProviderType) => {
    setProvider(nextProvider);
    setAvailableModels([]);
    setFetchError(null);
    setFetchSuccessNote(null);
    setTestResult(null);

    if (
      nextProvider === "OpenCodeGo" &&
      (!baseUrl.trim() ||
        baseUrl.trim() === DEFAULT_OPENAI_URL ||
        baseUrl.trim() === LEGACY_OPENCODE_URL)
    ) {
      setBaseUrl(DEFAULT_OPENCODE_URL);
    } else if (
      nextProvider === "OpenAiCompatible" &&
      (!baseUrl.trim() ||
        baseUrl.trim() === DEFAULT_OPENCODE_URL ||
        baseUrl.trim() === LEGACY_OPENCODE_URL)
    ) {
      setBaseUrl(DEFAULT_OPENAI_URL);
    }
  };

  const buildProbeBody = () => ({
    slot,
    provider,
    baseUrl,
    model,
    wireFormat,
    executablePath,
    effort,
    agent,
    timeoutSeconds,
    temperature,
    maxTokens,
  });

  const handleFetchModels = async () => {
    setFetchingModels(true);
    setFetchError(null);
    setFetchSuccessNote(null);

    try {
      const { data, error } = await postAdminConfigFetchAiModels({
        body: buildProbeBody(),
      });

      if (error || !data) {
        setFetchError(t("aiModel.feedback.fetchModelsFailed"));
        return;
      }

      if (!data.success) {
        setFetchError(
          data.errorMessage || t("aiModel.feedback.discoveryFailed"),
        );
        return;
      }

      const discovered = (data.models ?? []).filter((m) => Boolean(m.id));
      setAvailableModels(discovered);
      setFetchSuccessNote(
        t("aiModel.feedback.modelsLoaded", { count: discovered.length }),
      );
    } finally {
      setFetchingModels(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      const { data, error } = await postAdminConfigTestAiSlot({
        body: buildProbeBody(),
      });

      if (error || !data) {
        setTestResult({
          success: false,
          message: t("aiModel.feedback.testFailed"),
          latencyMs: 0,
        });
        return;
      }

      setTestResult(data);
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveFeedback(null);

    try {
      const { data, error } = await postAdminConfigUpdateAiSlot({
        body: {
          slot,
          provider,
          baseUrl,
          model,
          wireFormat,
          executablePath,
          effort,
          agent,
          timeoutSeconds,
          temperature,
          maxTokens,
        },
      });

      if (error || !data) {
        setSaveFeedback({
          severity: "error",
          message: t("aiModel.feedback.saveFailed"),
        });
        return;
      }

      setTimeoutSeconds(data.timeoutSeconds ?? timeoutSeconds);
      onSaved(data);
      setSaveFeedback({
        severity: "success",
        message: t("aiModel.feedback.saved", { title }),
      });
    } finally {
      setSaving(false);
    }
  };

  const isHttpProvider =
    provider === "OpenAiCompatible" || provider === "OpenCodeGo";
  const selectedOption =
    availableModels.find((m) => m.id === model) ?? (model ? model : null);

  const slotKeyName =
    slot === "Heavy" ? "Ai:HeavyApiKey" : "Ai:WorkhorseApiKey";
  const effectiveKeyConfigured = Boolean(initialConfig.hasApiKey);

  return (
    <Card variant="outlined" sx={{ height: "100%" }}>
      <CardContent>
        <Stack spacing={2.5}>
          <Stack
            direction="row"
            spacing={1}
            sx={{ justifyContent: "space-between", alignItems: "flex-start" }}
          >
            <Box>
              <Typography variant="h6">{title}</Typography>
              <Typography variant="body2" color="text.secondary">
                {description}
              </Typography>
            </Box>
            <Chip
              size="small"
              color={slot === "Heavy" ? "secondary" : "primary"}
              label={
                slot === "Heavy"
                  ? t("aiModel.roles.architect")
                  : t("aiModel.roles.builder")
              }
            />
          </Stack>

          <Divider />

          <FormControl fullWidth size="small">
            <InputLabel id={`${slot}-provider-label`}>
              {t("aiModel.provider.label")}
            </InputLabel>
            <Select
              labelId={`${slot}-provider-label`}
              label={t("aiModel.provider.label")}
              value={provider}
              onChange={(e) =>
                handleProviderChange(e.target.value as AiProviderType)
              }
            >
              <MenuItem value="OpenAiCompatible">
                {t("aiModel.provider.openAiCompatible")}
              </MenuItem>
              <MenuItem value="OpenCodeGo">OpenCode Go</MenuItem>
              <MenuItem value="AntigravityAgy">
                {t("aiModel.provider.antigravity")}
              </MenuItem>
            </Select>
          </FormControl>

          {isHttpProvider && (
            <>
              <TextField
                label={t("aiModel.baseUrl.label")}
                size="small"
                fullWidth
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder={
                  provider === "OpenCodeGo"
                    ? DEFAULT_OPENCODE_URL
                    : DEFAULT_OPENAI_URL
                }
                helperText={
                  provider === "OpenCodeGo"
                    ? t("aiModel.baseUrl.opencodeHelper")
                    : undefined
                }
              />

              <Alert
                severity={effectiveKeyConfigured ? "success" : "info"}
                icon={<KeyIcon fontSize="small" />}
                variant="outlined"
              >
                <Typography variant="caption" sx={{ display: "block" }}>
                  <Trans
                    i18nKey={
                      effectiveKeyConfigured
                        ? "aiModel.apiKey.loaded"
                        : "aiModel.apiKey.missing"
                    }
                    values={{ key: slotKeyName }}
                    components={{ code: <code /> }}
                  />
                </Typography>
              </Alert>

              {provider === "OpenCodeGo" && (
                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel id={`${slot}-wire-label`}>
                        {t("aiModel.wireFormat.label")}
                      </InputLabel>
                      <Select
                        labelId={`${slot}-wire-label`}
                        label={t("aiModel.wireFormat.label")}
                        value={wireFormat}
                        onChange={(e) =>
                          setWireFormat(e.target.value as AiWireFormat)
                        }
                      >
                        <MenuItem value="OpenAi">
                          OpenAI (/chat/completions)
                        </MenuItem>
                        <MenuItem value="Anthropic">
                          Anthropic (/messages)
                        </MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel id={`${slot}-opencode-effort-label`}>
                        {t("aiModel.effort.label")}
                      </InputLabel>
                      <Select
                        labelId={`${slot}-opencode-effort-label`}
                        label={t("aiModel.effort.label")}
                        value={effort}
                        onChange={(e) => setEffort(e.target.value)}
                      >
                        {REASONING_EFFORT_LEVELS.map((opt) => (
                          <MenuItem
                            key={opt.value || "default"}
                            value={opt.value}
                          >
                            {t(opt.labelKey)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              )}

              {provider === "OpenAiCompatible" && (
                <FormControl fullWidth size="small">
                  <InputLabel id={`${slot}-openai-effort-label`}>
                    {t("aiModel.effort.label")}
                  </InputLabel>
                  <Select
                    labelId={`${slot}-openai-effort-label`}
                    label={t("aiModel.effort.label")}
                    value={effort}
                    onChange={(e) => setEffort(e.target.value)}
                  >
                    {REASONING_EFFORT_LEVELS.map((opt) => (
                      <MenuItem key={opt.value || "default"} value={opt.value}>
                        {t(opt.labelKey)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            </>
          )}

          {provider === "AntigravityAgy" && (
            <Grid container spacing={1.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label={t("aiModel.agy.executablePath")}
                  size="small"
                  fullWidth
                  value={executablePath}
                  onChange={(e) => setExecutablePath(e.target.value)}
                  placeholder="agy"
                  helperText={t("aiModel.agy.executablePathHelper")}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label={t("aiModel.agy.customAgent")}
                  size="small"
                  fullWidth
                  value={agent}
                  onChange={(e) => setAgent(e.target.value)}
                  placeholder={t("aiModel.agy.customAgentPlaceholder")}
                />
              </Grid>
            </Grid>
          )}

          {/* Model Picker UI */}
          <Stack spacing={1}>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: "flex-start" }}
            >
              <Autocomplete<AiModelOption, false, false, true>
                freeSolo
                fullWidth
                size="small"
                options={availableModels}
                value={selectedOption}
                inputValue={model}
                onInputChange={(_, newValue) => setModel(newValue)}
                onChange={(_, newValue) => {
                  if (typeof newValue === "string") {
                    setModel(newValue);
                  } else if (newValue?.id) {
                    setModel(newValue.id);
                  } else {
                    setModel("");
                  }
                }}
                getOptionLabel={(option) =>
                  typeof option === "string"
                    ? option
                    : (option.id ?? option.displayName ?? "")
                }
                renderOption={(props, option) => (
                  <li {...props} key={option.id ?? option.displayName}>
                    <Stack>
                      <Typography variant="body2">
                        {option.displayName || option.id}
                      </Typography>
                      {option.displayName &&
                        option.id &&
                        option.displayName !== option.id && (
                          <Typography variant="caption" color="text.secondary">
                            {option.id}
                          </Typography>
                        )}
                    </Stack>
                  </li>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("aiModel.model.label")}
                    placeholder={
                      provider === "AntigravityAgy"
                        ? t("aiModel.model.placeholderAgy")
                        : t("aiModel.model.placeholder")
                    }
                  />
                )}
              />

              <Button
                variant="outlined"
                onClick={handleFetchModels}
                disabled={fetchingModels}
                startIcon={
                  fetchingModels ? (
                    <CircularProgress size={16} />
                  ) : (
                    <RefreshIcon />
                  )
                }
                sx={{ whiteSpace: "nowrap", minHeight: 40 }}
              >
                {t("aiModel.actions.fetchModels")}
              </Button>
            </Stack>

            {fetchSuccessNote && (
              <Typography variant="caption" color="success.main">
                {fetchSuccessNote}
              </Typography>
            )}
            {fetchError && (
              <Alert severity="warning" variant="outlined">
                {fetchError}
              </Alert>
            )}
          </Stack>

          <Grid container spacing={1.5}>
            <Grid size={4}>
              <TextField
                label={t("aiModel.timeout.label")}
                type="number"
                size="small"
                fullWidth
                value={timeoutSeconds}
                onChange={(e) => {
                  const parsed = Number(e.target.value);
                  setTimeoutSeconds(
                    Number.isFinite(parsed) && parsed >= 0
                      ? Math.floor(parsed)
                      : 0,
                  );
                }}
                slotProps={{ htmlInput: { min: 0 } }}
                helperText={t("aiModel.timeout.helper")}
              />
            </Grid>
            {isHttpProvider && (
              <>
                <Grid size={4}>
                  <TextField
                    label={t("aiModel.temperature.label")}
                    type="number"
                    size="small"
                    fullWidth
                    value={temperature}
                    onChange={(e) =>
                      setTemperature(Number(e.target.value) || 0)
                    }
                    slotProps={{ htmlInput: { min: 0, max: 2, step: 0.1 } }}
                  />
                </Grid>
                <Grid size={4}>
                  <TextField
                    label={t("aiModel.maxTokens.label")}
                    type="number"
                    size="small"
                    fullWidth
                    value={maxTokens}
                    onChange={(e) =>
                      setMaxTokens(Number(e.target.value) || 4096)
                    }
                    slotProps={{
                      htmlInput: { min: 64, max: 65536, step: 256 },
                    }}
                  />
                </Grid>
              </>
            )}
          </Grid>

          {testResult && (
            <Alert
              severity={testResult.success ? "success" : "error"}
              icon={testResult.success ? <CheckCircleIcon /> : <ErrorIcon />}
            >
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {testResult.message} ({testResult.latencyMs ?? 0} ms)
              </Typography>
              {testResult.sampleOutput && (
                <Typography variant="caption" sx={{ display: "block" }}>
                  {t("aiModel.test.output", {
                    output: testResult.sampleOutput,
                  })}
                </Typography>
              )}
            </Alert>
          )}

          {saveFeedback && (
            <Alert
              severity={saveFeedback.severity}
              onClose={() => setSaveFeedback(null)}
            >
              {saveFeedback.message}
            </Alert>
          )}

          <Stack
            direction="row"
            spacing={1}
            sx={{ justifyContent: "flex-end" }}
          >
            <Button
              variant="outlined"
              onClick={handleTestConnection}
              disabled={testing || saving}
              startIcon={
                testing ? <CircularProgress size={16} /> : <PlayArrowIcon />
              }
            >
              {t("aiModel.actions.testConnection")}
            </Button>
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={saving}
              startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />}
            >
              {t("aiModel.actions.saveSlot", { slot })}
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default AiModelSlotCard;
