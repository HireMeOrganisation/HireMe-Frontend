import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import RefreshIcon from "@mui/icons-material/Refresh";
import SaveIcon from "@mui/icons-material/Save";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useState } from "react";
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
const DEFAULT_OPENCODE_URL = "https://opencode.ai/zen/go/v1";
const AGY_EFFORT_LEVELS = ["none", "low", "medium", "high", "xhigh", "max"];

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
  const [provider, setProvider] = useState<AiProviderType>(
    initialConfig.provider ?? "OpenAiCompatible",
  );
  const [baseUrl, setBaseUrl] = useState<string>(
    initialConfig.baseUrl ?? DEFAULT_OPENAI_URL,
  );
  const [apiKey, setApiKey] = useState<string>("");
  const [hasApiKey, setHasApiKey] = useState<boolean>(
    Boolean(initialConfig.hasApiKey),
  );
  const [clearApiKey, setClearApiKey] = useState<boolean>(false);
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [model, setModel] = useState<string>(initialConfig.model ?? "");
  const [wireFormat, setWireFormat] = useState<AiWireFormat>(
    initialConfig.wireFormat ?? "OpenAi",
  );
  const [executablePath, setExecutablePath] = useState<string>(
    initialConfig.executablePath ?? "agy",
  );
  const [effort, setEffort] = useState<string>(
    initialConfig.effort ?? (slot === "Heavy" ? "high" : "medium"),
  );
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
      (!baseUrl.trim() || baseUrl.trim() === DEFAULT_OPENAI_URL)
    ) {
      setBaseUrl(DEFAULT_OPENCODE_URL);
    } else if (
      nextProvider === "OpenAiCompatible" &&
      (!baseUrl.trim() || baseUrl.trim() === DEFAULT_OPENCODE_URL)
    ) {
      setBaseUrl(DEFAULT_OPENAI_URL);
    }
  };

  const buildProbeBody = () => ({
    slot,
    provider,
    baseUrl,
    apiKey: clearApiKey ? "" : apiKey || null,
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
        setFetchError("Failed to contact backend for model discovery.");
        return;
      }

      if (!data.success) {
        setFetchError(data.errorMessage || "Model discovery failed.");
        return;
      }

      const discovered = (data.models ?? []).filter((m) => Boolean(m.id));
      setAvailableModels(discovered);
      setFetchSuccessNote(`Loaded ${discovered.length} model(s).`);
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
          message: "Request failed while testing connection.",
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
          apiKey: apiKey.trim() ? apiKey.trim() : null,
          clearApiKey,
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
          message: "Failed to save AI slot configuration.",
        });
        return;
      }

      setApiKey("");
      setClearApiKey(false);
      setHasApiKey(Boolean(data.hasApiKey));
      onSaved(data);
      setSaveFeedback({
        severity: "success",
        message: `${title} configuration saved.`,
      });
    } finally {
      setSaving(false);
    }
  };

  const isHttpProvider =
    provider === "OpenAiCompatible" || provider === "OpenCodeGo";
  const selectedOption =
    availableModels.find((m) => m.id === model) ?? (model ? model : null);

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
              label={slot === "Heavy" ? "Architect" : "Builder"}
            />
          </Stack>

          <Divider />

          <FormControl fullWidth size="small">
            <InputLabel id={`${slot}-provider-label`}>Provider</InputLabel>
            <Select
              labelId={`${slot}-provider-label`}
              label="Provider"
              value={provider}
              onChange={(e) =>
                handleProviderChange(e.target.value as AiProviderType)
              }
            >
              <MenuItem value="OpenAiCompatible">
                OpenAI-Compatible (OpenAI, OpenRouter, Ollama, Gemini)
              </MenuItem>
              <MenuItem value="OpenCodeGo">OpenCode Go</MenuItem>
              <MenuItem value="AntigravityAgy">
                Antigravity Agent (agy CLI)
              </MenuItem>
            </Select>
          </FormControl>

          {isHttpProvider && (
            <>
              <TextField
                label="Base URL"
                size="small"
                fullWidth
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder={
                  provider === "OpenCodeGo"
                    ? DEFAULT_OPENCODE_URL
                    : DEFAULT_OPENAI_URL
                }
              />

              <Stack spacing={0.5}>
                <TextField
                  label="API Key"
                  size="small"
                  fullWidth
                  type={showApiKey ? "text" : "password"}
                  value={apiKey}
                  disabled={clearApiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={
                    hasApiKey
                      ? "Configured — leave blank to keep existing key"
                      : "Enter API key (optional for local Ollama/vLLM)"
                  }
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          {hasApiKey && !clearApiKey && (
                            <Chip
                              label="Saved"
                              size="small"
                              color="success"
                              variant="outlined"
                              sx={{ mr: 0.5 }}
                            />
                          )}
                          <IconButton
                            size="small"
                            onClick={() => setShowApiKey((prev) => !prev)}
                            edge="end"
                            aria-label="Toggle API key visibility"
                          >
                            {showApiKey ? (
                              <VisibilityOffIcon fontSize="small" />
                            ) : (
                              <VisibilityIcon fontSize="small" />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
                {hasApiKey && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={clearApiKey}
                        onChange={(e) => setClearApiKey(e.target.checked)}
                      />
                    }
                    label={
                      <Typography variant="caption" color="text.secondary">
                        Clear saved API key on save
                      </Typography>
                    }
                  />
                )}
              </Stack>

              {provider === "OpenCodeGo" && (
                <FormControl fullWidth size="small">
                  <InputLabel id={`${slot}-wire-label`}>Wire Format</InputLabel>
                  <Select
                    labelId={`${slot}-wire-label`}
                    label="Wire Format"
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
              )}
            </>
          )}

          {provider === "AntigravityAgy" && (
            <Grid container spacing={1.5}>
              <Grid size={{ xs: 12, sm: 7 }}>
                <TextField
                  label="agy Executable Path"
                  size="small"
                  fullWidth
                  value={executablePath}
                  onChange={(e) => setExecutablePath(e.target.value)}
                  placeholder="agy"
                  helperText="Uses 'agy' from PATH or ~/.local/bin/agy"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 5 }}>
                <FormControl fullWidth size="small">
                  <InputLabel id={`${slot}-effort-label`}>
                    Reasoning Effort
                  </InputLabel>
                  <Select
                    labelId={`${slot}-effort-label`}
                    label="Reasoning Effort"
                    value={effort}
                    onChange={(e) => setEffort(e.target.value)}
                  >
                    {AGY_EFFORT_LEVELS.map((level) => (
                      <MenuItem key={level} value={level}>
                        {level}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={12}>
                <TextField
                  label="Custom Agent (optional)"
                  size="small"
                  fullWidth
                  value={agent}
                  onChange={(e) => setAgent(e.target.value)}
                  placeholder="Leave blank for default agy agent"
                />
              </Grid>
            </Grid>
          )}

          {/* Model Picker UI */}
          <Stack spacing={1}>
            <Stack direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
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
                    label="Model"
                    placeholder={
                      provider === "AntigravityAgy"
                        ? "Pick via Fetch Models or leave blank for default"
                        : "Pick via Fetch Models or type a model ID"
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
                Fetch Models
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
                label="Timeout (s)"
                type="number"
                size="small"
                fullWidth
                value={timeoutSeconds}
                onChange={(e) =>
                  setTimeoutSeconds(Number(e.target.value) || 120)
                }
                slotProps={{ htmlInput: { min: 10, max: 600 } }}
              />
            </Grid>
            {isHttpProvider && (
              <>
                <Grid size={4}>
                  <TextField
                    label="Temperature"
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
                    label="Max Tokens"
                    type="number"
                    size="small"
                    fullWidth
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(Number(e.target.value) || 4096)}
                    slotProps={{ htmlInput: { min: 64, max: 65536, step: 256 } }}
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
                  Output: {testResult.sampleOutput}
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

          <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
            <Button
              variant="outlined"
              onClick={handleTestConnection}
              disabled={testing || saving}
              startIcon={
                testing ? <CircularProgress size={16} /> : <PlayArrowIcon />
              }
            >
              Test Connection
            </Button>
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={saving}
              startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />}
            >
              Save {slot} Slot
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default AiModelSlotCard;
