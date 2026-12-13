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
import { postSpacesCreate, type ProblemDetails } from "../../api";
import useSpaceStoreShallow from "../../stores/spaceState.ts";

export const CreateSpace = () => {
  const navigate = useNavigate();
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
      setError("Space name must be at least 2 characters.");
      return;
    }
    if (fullName.trim().length < 2) {
      setError("Person's full name must be at least 2 characters.");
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
          (apiError as ProblemDetails)?.detail ?? "Failed to create space.",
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
          Create New Space
        </Typography>
        <Typography variant="body2" color="text.secondary">
          A Space represents a person / candidate profile with its own CV data,
          application tracker, mailbox forwarding alias, and moderators.
        </Typography>
      </Box>

      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2} component="form" onSubmit={handleSubmit}>
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Space Name"
              required
              fullWidth
              size="small"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex — Backend Engineer"
              helperText="Short label shown in the sidebar and spaces list."
            />

            <TextField
              label="Person's Full Name"
              required
              fullWidth
              size="small"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Alex Kowalski"
              helperText="The name that will appear on generated CVs."
            />

            <TextField
              label="Headline / Target Role (optional)"
              fullWidth
              size="small"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Senior .NET & React Full-Stack Developer"
            />

            <TextField
              label="Contact / Forwarding Email (optional)"
              type="email"
              fullWidth
              size="small"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="alex.jobs@gmail.com"
              helperText="Displayed on CVs and used for matching forwarded employer emails (separate from your login email)."
            />

            <TextField
              label="Description (optional)"
              fullWidth
              size="small"
              multiline
              minRows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes about this profile or target market."
            />

            <Divider />

            <TextField
              label="Initial AI CV Style Guidance (optional)"
              fullWidth
              size="small"
              multiline
              minRows={3}
              value={aiStyleGuidance}
              onChange={(e) => setAiStyleGuidance(e.target.value)}
              placeholder="e.g. Clean single-page modern layout, slate blue accents, concise metric-driven bullets."
              helperText="You can expand full work history, skills, education, and styling on the next screen."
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
                Cancel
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
                Create Space & Fill Profile
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default CreateSpace;
