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
import { useTranslation } from "react-i18next";

type ResetPasswordErrors = Partial<
  Record<"email" | "token" | "password" | "confirmPassword" | "form", string>
>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ResetPassword = () => {
  const { t } = useTranslation();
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
      nextErrors.email = t("common.validation.emailRequired");
    } else if (!EMAIL_REGEX.test(email)) {
      nextErrors.email = t("common.validation.emailInvalid");
    }

    if (!token) {
      nextErrors.token = t("common.validation.tokenRequired");
    }

    if (formData.password.length < 8) {
      nextErrors.password = t("common.validation.passwordMin");
    }

    if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = t("common.validation.passwordMismatch");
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
            : error.detail ||
              error.title ||
              t("auth.resetPassword.failureFallback");
        setErrors({ form: errorMessage });
        return;
      }

      setSuccess(data?.message ?? t("auth.resetPassword.successFallback"));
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
            <Alert severity="info">{t("auth.resetPassword.disabled")}</Alert>
          ) : success ? (
            <Stack spacing={2}>
              <Typography
                variant="h4"
                component="h1"
                sx={{ textAlign: "center" }}
              >
                {t("auth.resetPassword.successTitle")}
              </Typography>
              <Alert severity="success">{success}</Alert>
              <Button variant="contained" color="primary" href="/login">
                {t("auth.resetPassword.backToLogin")}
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
                {t("auth.resetPassword.title")}
              </Typography>

              {errors.form && <Alert severity="error">{errors.form}</Alert>}

              <FormControl error={Boolean(errors.email)} fullWidth>
                <InputLabel htmlFor="reset-email">
                  {t("auth.resetPassword.emailLabel")}
                </InputLabel>
                <Input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleFieldChange("email")}
                  aria-describedby="reset-email-helper-text"
                />
                <FormHelperText id="reset-email-helper-text">
                  {errors.email ?? t("auth.resetPassword.emailHelper")}
                </FormHelperText>
              </FormControl>

              <FormControl error={Boolean(errors.token)} fullWidth>
                <InputLabel htmlFor="reset-token">
                  {t("auth.resetPassword.tokenLabel")}
                </InputLabel>
                <Input
                  id="reset-token"
                  type="text"
                  autoComplete="off"
                  value={formData.token}
                  onChange={handleFieldChange("token")}
                  aria-describedby="reset-token-helper-text"
                />
                <FormHelperText id="reset-token-helper-text">
                  {errors.token ?? t("auth.resetPassword.tokenHelper")}
                </FormHelperText>
              </FormControl>

              <FormControl error={Boolean(errors.password)} fullWidth>
                <InputLabel htmlFor="reset-password">
                  {t("auth.resetPassword.newPasswordLabel")}
                </InputLabel>
                <Input
                  id="reset-password"
                  type="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleFieldChange("password")}
                  aria-describedby="reset-password-helper-text"
                />
                <FormHelperText id="reset-password-helper-text">
                  {errors.password ?? t("auth.resetPassword.newPasswordHelper")}
                </FormHelperText>
              </FormControl>

              <FormControl error={Boolean(errors.confirmPassword)} fullWidth>
                <InputLabel htmlFor="reset-confirm-password">
                  {t("auth.resetPassword.confirmPasswordLabel")}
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
                  {errors.confirmPassword ??
                    t("auth.resetPassword.confirmPasswordHelper")}
                </FormHelperText>
              </FormControl>

              <Divider />

              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
              >
                {loading
                  ? t("auth.resetPassword.submitting")
                  : t("auth.resetPassword.submit")}
              </Button>
            </Stack>
          )}
        </Paper>
      </CenterGrid>
    </Grid>
  );
};

export default ResetPassword;
