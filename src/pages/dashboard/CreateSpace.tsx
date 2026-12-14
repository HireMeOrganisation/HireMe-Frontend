import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { postSpacesCreate, type ProblemDetails } from "../../api";
import useSpaceStoreShallow from "../../stores/spaceState.ts";

export const CreateSpace = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [setCurrentSpace] = useSpaceStoreShallow((state) => [
    state.setCurrentSpace,
  ]);

  const [name, setName] = useState<string>("");
  const [fullName, setFullName] = useState<string>("");
  const [headline, setHeadline] = useState<string>("");
  const [contactEmail, setContactEmail] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [aiStyleGuidance, setAiStyleGuidance] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError(t("spaces.create.validation.nameMin"));
      return;
    }
    if (fullName.trim().length < 2) {
      setError(t("spaces.create.validation.fullNameMin"));
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: apiError } = await postSpacesCreate({
        body: {
          name: name.trim(),
          fullName: fullName.trim(),
          description: description.trim() || null,
          contactEmail: contactEmail.trim(),
          headline: headline.trim() || null,
          aiStyleGuidance: aiStyleGuidance.trim() || null,
        },
      });

      if (apiError || !data?.id) {
        setError(
          (apiError as ProblemDetails)?.detail ?? t("spaces.create.error"),
        );
        return;
      }

      setCurrentSpace(data);
      navigate(`/dashboard/space/${data.id}/data`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Stack spacing={2.5} sx={{ maxWidth: 720 }}>
      <Box>
        <Typography variant="h4" component="h1">
          {t("dashboard.createNewSpace")}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t("spaces.create.subtitle")}
        </Typography>
      </Box>

      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2} component="form" onSubmit={handleSubmit}>
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label={t("spaces.create.fields.name.label")}
              required
              fullWidth
              size="small"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("spaces.create.fields.name.placeholder")}
              helperText={t("spaces.create.fields.name.helper")}
            />

            <TextField
              label={t("spaces.create.fields.fullName.label")}
              required
              fullWidth
              size="small"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t("spaces.create.fields.fullName.placeholder")}
              helperText={t("spaces.create.fields.fullName.helper")}
            />

            <TextField
              label={t("spaces.create.fields.headline.label")}
              fullWidth
              size="small"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder={t("spaces.create.fields.headline.placeholder")}
            />

            <TextField
              label={t("spaces.create.fields.contactEmail.label")}
              type="email"
              fullWidth
              size="small"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="alex.jobs@gmail.com"
              helperText={t("spaces.create.fields.contactEmail.helper")}
            />

            <TextField
              label={t("spaces.create.fields.description.label")}
              fullWidth
              size="small"
              multiline
              minRows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("spaces.create.fields.description.placeholder")}
            />

            <Divider />

            <TextField
              label={t("spaces.create.fields.aiStyleGuidance.label")}
              fullWidth
              size="small"
              multiline
              minRows={3}
              value={aiStyleGuidance}
              onChange={(e) => setAiStyleGuidance(e.target.value)}
              placeholder={t(
                "spaces.create.fields.aiStyleGuidance.placeholder",
              )}
              helperText={t("spaces.create.fields.aiStyleGuidance.helper")}
            />

            <Stack
              direction="row"
              spacing={1}
              sx={{ justifyContent: "flex-end" }}
            >
              <Button
                variant="outlined"
                onClick={() => navigate("/dashboard/my-spaces")}
                disabled={submitting}
              >
                {t("common.actions.cancel")}
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={submitting}
                startIcon={
                  submitting ? (
                    <CircularProgress size={16} />
                  ) : (
                    <AddCircleIcon />
                  )
                }
              >
                {t("spaces.create.submit")}
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default CreateSpace;
