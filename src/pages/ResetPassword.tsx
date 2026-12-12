import {
  Alert,
  Button,
  Divider,
  FormControl,
  FormHelperText,
  Grid,
  Input,
  InputLabel,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import * as React from "react";
import { useState } from "react";
import CenterGrid from "../components/CenterGrid";
import { postAuthResetPassword } from "../api";
import usePageStoreShallow from "../stores/pageState.ts";

type ResetPasswordErrors = Partial<
  Record<"email" | "token" | "password" | "confirmPassword" | "form", string>
>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ResetPassword = () => {
  const [enablePasswordReset] = usePageStoreShallow((state) => [
    state.enablePasswordReset,
  ]);

  const [formData, setFormData] = useState({
    email: "",
    token: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<ResetPasswordErrors>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleFieldChange =
    (field: keyof typeof formData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));
      setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));
    };

  const validate = (): boolean => {
    const nextErrors: ResetPasswordErrors = {};
    const email = formData.email.trim();
    const token = formData.token.trim();

    if (!email) {
      nextErrors.email = "Email is required";
    } else if (!EMAIL_REGEX.test(email)) {
      nextErrors.email = "Enter a valid email address";
    }

    if (!token) {
      nextErrors.token = "Reset token is required";
    }

    if (formData.password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters";
    }

    if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const { data, error } = await postAuthResetPassword({
        body: {
          email: formData.email.trim(),
          token: formData.token.trim(),
          newPassword: formData.password, // Rename to `newPassword` if required by your API schema
        },
      });

      if (error) {
        const errorMessage =
          typeof error === "string"
            ? error
            : error.detail || error.title || "Unable to reset password";
        setErrors({ form: errorMessage });
        return;
      }

      setSuccess(data?.message ?? "Your password has been reset successfully.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid container spacing={1}>
      <CenterGrid>
        <Paper
          sx={{
            p: 4,
            width: { xs: "90%", sm: "66%", md: "460px" },
          }}
          elevation={3}
        >
          {!enablePasswordReset ? (
            <Alert severity="info">Password reset is currently disabled.</Alert>
          ) : success ? (
            <Stack spacing={2}>
              <Typography
                variant="h4"
                component="h1"
                sx={{ textAlign: "center" }}
              >
                Password Reset
              </Typography>
              <Alert severity="success">{success}</Alert>
              <Button variant="contained" color="primary" href="/login">
                Back to Login
              </Button>
            </Stack>
          ) : (
            <Stack
              component="form"
              noValidate
              onSubmit={handleSubmit}
              spacing={2}
            >
              <Typography
                variant="h4"
                component="h1"
                sx={{ textAlign: "center" }}
              >
                Reset Password
              </Typography>

              {errors.form && <Alert severity="error">{errors.form}</Alert>}

              <FormControl error={Boolean(errors.email)} fullWidth>
                <InputLabel htmlFor="reset-email">Email</InputLabel>
                <Input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleFieldChange("email")}
                  aria-describedby="reset-email-helper-text"
                />
                <FormHelperText id="reset-email-helper-text">
                  {errors.email ?? "Enter your email address"}
                </FormHelperText>
              </FormControl>

              <FormControl error={Boolean(errors.token)} fullWidth>
                <InputLabel htmlFor="reset-token">Reset Token</InputLabel>
                <Input
                  id="reset-token"
                  type="text"
                  autoComplete="off"
                  value={formData.token}
                  onChange={handleFieldChange("token")}
                  aria-describedby="reset-token-helper-text"
                />
                <FormHelperText id="reset-token-helper-text">
                  {errors.token ?? "Enter the reset token from your email"}
                </FormHelperText>
              </FormControl>

              <FormControl error={Boolean(errors.password)} fullWidth>
                <InputLabel htmlFor="reset-password">New Password</InputLabel>
                <Input
                  id="reset-password"
                  type="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleFieldChange("password")}
                  aria-describedby="reset-password-helper-text"
                />
                <FormHelperText id="reset-password-helper-text">
                  {errors.password ?? "Must be at least 8 characters"}
                </FormHelperText>
              </FormControl>

              <FormControl error={Boolean(errors.confirmPassword)} fullWidth>
                <InputLabel htmlFor="reset-confirm-password">
                  Confirm New Password
                </InputLabel>
                <Input
                  id="reset-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleFieldChange("confirmPassword")}
                  aria-describedby="reset-confirm-password-helper-text"
                />
                <FormHelperText id="reset-confirm-password-helper-text">
                  {errors.confirmPassword ?? "Re-enter your new password"}
                </FormHelperText>
              </FormControl>

              <Divider />

              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
              >
                {loading ? "Resetting password..." : "Reset Password"}
              </Button>
            </Stack>
          )}
        </Paper>
      </CenterGrid>
    </Grid>
  );
};

export default ResetPassword;
