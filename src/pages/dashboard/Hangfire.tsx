import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useEffect, useState } from "react";
import { postAdminHangfireCreateSession } from "../../api";

export const Hangfire = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardUrl, setDashboardUrl] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [iframeKey, setIframeKey] = useState<number>(0);

  const initSession = async () => {
    setLoading(true);
    setError(null);
    const { data, error: apiError } = await postAdminHangfireCreateSession({
      withCredentials: true,
    });

    if (apiError || !data?.dashboardUrl) {
      setError(
        "Failed to establish an operator session for Hangfire. Please verify your Op privileges and retry.",
      );
      setLoading(false);
      return;
    }

    setDashboardUrl(data.dashboardUrl);
    setExpiresAt(data.expiresAtUtc ?? null);
    setIframeKey((prev) => prev + 1);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error: apiError } = await postAdminHangfireCreateSession({
        withCredentials: true,
      });
      if (cancelled) return;

      if (apiError || !data?.dashboardUrl) {
        setError(
          "Failed to establish an operator session for Hangfire. Please verify your Op privileges and retry.",
        );
        setLoading(false);
        return;
      }

      setDashboardUrl(data.dashboardUrl);
      setExpiresAt(data.expiresAtUtc ?? null);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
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
              Hangfire
            </Typography>
            {expiresAt && !error && (
              <Chip
                size="small"
                color="success"
                variant="outlined"
                label={`Session active until ${new Date(expiresAt).toLocaleTimeString()}`}
              />
            )}
          </Stack>
          <Typography variant="body2" color="text.secondary">
            Live background job queues, recurring IMAP sync, and AI CV
            generation workers.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshIcon />}
            disabled={loading}
            onClick={() => void initSession()}
          >
            Refresh
          </Button>
          {dashboardUrl && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<OpenInNewIcon />}
              onClick={() =>
                window.open(dashboardUrl, "_blank", "noopener,noreferrer")
              }
            >
              Open in New Tab
            </Button>
          )}
        </Stack>
      </Stack>

      {error && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => void initSession()}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading && (
        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1.5,
          }}
        >
          <CircularProgress size={24} />
          <Typography color="text.secondary">
            Initializing operator Hangfire session...
          </Typography>
        </Box>
      )}

      {!loading && dashboardUrl && !error && (
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            border: 1,
            borderColor: "divider",
            borderRadius: 1,
            overflow: "hidden",
            bgcolor: "#ffffff",
          }}
        >
          <iframe
            key={iframeKey}
            src={dashboardUrl}
            title="Hangfire Dashboard"
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              display: "block",
            }}
          />
        </Box>
      )}
    </Box>
  );
};

export default Hangfire;
