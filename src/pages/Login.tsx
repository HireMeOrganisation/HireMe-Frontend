import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  Input,
  InputLabel,
  Paper,
  Stack,
  Typography,
  useColorScheme,
} from "@mui/material";
import * as React from "react";
import { useRef, useState } from "react";
import CenterGrid from "../components/CenterGrid";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import {
  postAuthLogin,
  postAuthRegister,
  postAuthRequestPasswordReset,
} from "../api";
import useUserStoreShallow from "../stores/userState.ts";
import usePageStoreShallow from "../stores/pageState.ts";

type LoginErrors = Partial<Record<"email" | "password" | "form", string>>;
type RegisterErrors = Partial<
  Record<
    | "username"
    | "email"
    | "password"
    | "confirmPassword"
    | "turnstile"
    | "form",
    string
  >
>;
type ResetErrors = Partial<Record<"email" | "turnstile" | "form", string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const Login = () => {
  const { mode } = useColorScheme();

  const [
    enablePasswordReset,
    enableTurnstile,
    enableUserLogin,
    enableUserRegistration,
  ] = usePageStoreShallow((state) => [
    state.enablePasswordReset,
    state.enableTurnstile,
    state.enableUserLogin,
    state.enableUserRegistration,
  ]);

  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  const turnstileRef = useRef<TurnstileInstance | null>(null);
  const { login } = useUserStoreShallow((state) => ({
    login: state.login,
  }));

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
    extendedPeriod: false,
  });
  const [loginErrors, setLoginErrors] = useState<LoginErrors>({});
  const [loginLoading, setLoginLoading] = useState(false);

  const [registerData, setRegisterData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [turnstileToken, setTurnstileToken] = useState("");
  const [registerErrors, setRegisterErrors] = useState<RegisterErrors>({});
  const [registerLoading, setRegisterLoading] = useState(false);

  const [showForgotPasswordDialog, setShowForgotPasswordDialog] =
    useState(false);
  const [emailOrUsernameForReset, setEmailOrUsernameForReset] = useState("");
  const [resetErrors, setResetErrors] = useState<ResetErrors>({});
  const [resetSuccess, setResetSuccess] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetTurnstileToken, setResetTurnstileToken] = useState("");
  const resetTurnstileRef = useRef<TurnstileInstance | null>(null);

  const validateLogin = (): boolean => {
    const errors: LoginErrors = {};
    const identifier = loginData.email.trim();

    if (!identifier) {
      errors.email = "Email or username is required";
    } else if (identifier.includes("@") && !EMAIL_REGEX.test(identifier)) {
      errors.email = "Enter a valid email address";
    }

    if (!loginData.password) {
      errors.password = "Password is required";
    }

    setLoginErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateRegister = (): boolean => {
    const errors: RegisterErrors = {};
    const username = registerData.username.trim();
    const email = registerData.email.trim();

    if (username.length < 3) {
      errors.username = "Username must be at least 3 characters";
    }
    if (!EMAIL_REGEX.test(email)) {
      errors.email = "Enter a valid email address";
    }
    if (registerData.password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    }
    if (registerData.confirmPassword !== registerData.password) {
      errors.confirmPassword = "Passwords do not match";
    }
    if (enableTurnstile && !turnstileToken) {
      errors.turnstile = "Please complete the verification challenge";
    }

    setRegisterErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLogin()) return;

    setLoginLoading(true);
    try {
      const { data, error } = await postAuthLogin({
        body: {
          email: loginData.email.trim(),
          password: loginData.password,
          extendedPeriod: loginData.extendedPeriod,
        },
      });

      if (error) {
        setLoginErrors({ form: "Invalid email/username or password" });
        return;
      }

      login(data);
      window.location.href = "/dashboard";
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateRegister()) return;

    setRegisterLoading(true);
    try {
      const { data, error } = await postAuthRegister({
        body: {
          username: registerData.username.trim(),
          email: registerData.email.trim(),
          password: registerData.password,
          turnstileToken: enableTurnstile ? turnstileToken : undefined,
        },
      });

      if (error) {
        const errorMessage =
          typeof error === "string"
            ? error
            : error.detail || error.title || "Registration failed";
        setRegisterErrors({ form: errorMessage });
        if (enableTurnstile) {
          turnstileRef.current?.reset(); // Turnstile tokens are single-use
          setTurnstileToken("");
        }
        return;
      }

      login(data);
      window.location.href = "/dashboard";
    } finally {
      setRegisterLoading(false);
    }
  };

  const onSendResetLink = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors: ResetErrors = {};
    const identifier = emailOrUsernameForReset.trim();

    if (!identifier) {
      errors.email = "Email or username is required";
    } else if (identifier.includes("@") && !EMAIL_REGEX.test(identifier)) {
      errors.email = "Enter a valid email address";
    }
    if (enableTurnstile && !resetTurnstileToken) {
      errors.turnstile = "Please complete the verification challenge";
    }

    setResetErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setResetLoading(true);
    try {
      const { data, error } = await postAuthRequestPasswordReset({
        body: {
          email: identifier,
          turnstileToken: enableTurnstile ? resetTurnstileToken : undefined,
        },
      });

      if (error) {
        const errorMessage =
          typeof error === "string"
            ? error
            : error.detail ||
              error.title ||
              "Unable to send password reset email";
        setResetErrors({ form: errorMessage });
        return;
      }

      setResetSuccess(
        data?.message ??
          "If an account with the provided email exists, a password reset email will be sent shortly.",
      );
    } finally {
      setResetLoading(false);
      if (enableTurnstile) {
        resetTurnstileRef.current?.reset(); // Turnstile tokens are single-use
        setResetTurnstileToken("");
      }
    }
  };

  const closeForgotPasswordDialog = () => {
    setShowForgotPasswordDialog(false);
    setEmailOrUsernameForReset("");
    setResetErrors({});
    setResetSuccess("");
    setResetTurnstileToken("");
    resetTurnstileRef.current?.reset();
  };

  return (
    <>
      <Grid container spacing={1}>
        <CenterGrid>
          <Paper
            sx={{
              pt: 2,
              pb: 2,
              width: "66%",
              alignItems: "center",
              display: "flex",
              justifyContent: "center",
            }}
            elevation={3}
          >
            {/* SIGN IN FORM */}
            <Grid size={5} hidden={!enableUserLogin}>
              <Stack
                component="form"
                noValidate
                onSubmit={handleLoginSubmit}
                spacing={2}
                sx={{ px: 4, py: 2 }}
              >
                <Typography
                  variant="h4"
                  component="h4"
                  sx={{ textAlign: "center" }}
                >
                  Sign In
                </Typography>

                {loginErrors.form && (
                  <Alert severity="error">{loginErrors.form}</Alert>
                )}

                <FormControl error={Boolean(loginErrors.email)}>
                  <InputLabel htmlFor="login-identifier">
                    Email or Username
                  </InputLabel>
                  <Input
                    id="login-identifier"
                    value={loginData.email}
                    onChange={(e) => {
                      setLoginData((p) => ({ ...p, email: e.target.value }));
                      setLoginErrors((p) => ({ ...p, email: undefined }));
                    }}
                    aria-describedby="login-identifier-helper-text"
                  />
                  <FormHelperText id="login-identifier-helper-text">
                    {loginErrors.email ?? "Enter your email or username"}
                  </FormHelperText>
                </FormControl>

                <FormControl error={Boolean(loginErrors.password)}>
                  <InputLabel htmlFor="password">Password</InputLabel>
                  <Input
                    id="password"
                    type="password"
                    value={loginData.password}
                    onChange={(e) => {
                      setLoginData((p) => ({ ...p, password: e.target.value }));
                      setLoginErrors((p) => ({ ...p, password: undefined }));
                    }}
                    aria-describedby="password-helper-text"
                  />
                  <FormHelperText id="password-helper-text">
                    {loginErrors.password ?? "Enter your password"}
                  </FormHelperText>
                </FormControl>

                <FormControlLabel
                  sx={{ justifyContent: "center" }}
                  control={
                    <Checkbox
                      color="secondary"
                      size="small"
                      checked={loginData.extendedPeriod}
                      onChange={(e) =>
                        setLoginData((p) => ({
                          ...p,
                          extendedPeriod: e.target.checked,
                        }))
                      }
                    />
                  }
                  label={
                    <Typography variant="body2">
                      Remember me for 2 weeks
                    </Typography>
                  }
                />
                <Typography
                  variant="body2"
                  sx={{ textAlign: "center" }}
                  hidden={!enablePasswordReset}
                >
                  Forgot your password?{" "}
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowForgotPasswordDialog(true);
                    }}
                  >
                    Reset it here
                  </a>
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ textAlign: "center" }}
                  hidden={!enablePasswordReset}
                >
                  Already got the reset token?{" "}
                  <a href="/reset-password">Go here</a>
                </Typography>
                <Divider />
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={loginLoading}
                >
                  {loginLoading ? "Signing in..." : "Login"}
                </Button>
              </Stack>
            </Grid>

            <Divider
              orientation="vertical"
              flexItem
              sx={{ mx: 2 }}
              hidden={!enableUserLogin || !enableUserRegistration}
            />

            {/* REGISTER FORM */}
            <Grid size={7} hidden={!enableUserRegistration}>
              <Stack
                component="form"
                noValidate
                onSubmit={handleRegisterSubmit}
                spacing={2}
                sx={{ px: 4, py: 2 }}
              >
                <Typography
                  variant="h4"
                  component="h4"
                  sx={{ textAlign: "center" }}
                >
                  Register
                </Typography>

                {registerErrors.form && (
                  <Alert severity="error">{registerErrors.form}</Alert>
                )}

                <FormControl error={Boolean(registerErrors.username)}>
                  <InputLabel htmlFor="new-username">Username</InputLabel>
                  <Input
                    id="new-username"
                    value={registerData.username}
                    onChange={(e) => {
                      setRegisterData((p) => ({
                        ...p,
                        username: e.target.value,
                      }));
                      setRegisterErrors((p) => ({ ...p, username: undefined }));
                    }}
                    aria-describedby="new-username-helper-text"
                  />
                  <FormHelperText id="new-username-helper-text">
                    {registerErrors.username ?? "Enter your desired username"}
                  </FormHelperText>
                </FormControl>

                <FormControl error={Boolean(registerErrors.email)}>
                  <InputLabel htmlFor="new-email">Email</InputLabel>
                  <Input
                    id="new-email"
                    type="email"
                    value={registerData.email}
                    onChange={(e) => {
                      setRegisterData((p) => ({ ...p, email: e.target.value }));
                      setRegisterErrors((p) => ({ ...p, email: undefined }));
                    }}
                    aria-describedby="new-email-helper-text"
                  />
                  <FormHelperText id="new-email-helper-text">
                    {registerErrors.email ?? "Enter your email address"}
                  </FormHelperText>
                </FormControl>

                <FormControl error={Boolean(registerErrors.password)}>
                  <InputLabel htmlFor="new-password">Password</InputLabel>
                  <Input
                    id="new-password"
                    type="password"
                    value={registerData.password}
                    onChange={(e) => {
                      setRegisterData((p) => ({
                        ...p,
                        password: e.target.value,
                      }));
                      setRegisterErrors((p) => ({ ...p, password: undefined }));
                    }}
                    aria-describedby="new-password-helper-text"
                  />
                  <FormHelperText id="new-password-helper-text">
                    {registerErrors.password ?? "Enter your desired password"}
                  </FormHelperText>
                </FormControl>

                <FormControl error={Boolean(registerErrors.confirmPassword)}>
                  <InputLabel htmlFor="confirm-password">
                    Confirm Password
                  </InputLabel>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={registerData.confirmPassword}
                    onChange={(e) => {
                      setRegisterData((p) => ({
                        ...p,
                        confirmPassword: e.target.value,
                      }));
                      setRegisterErrors((p) => ({
                        ...p,
                        confirmPassword: undefined,
                      }));
                    }}
                    aria-describedby="confirm-password-helper-text"
                  />
                  <FormHelperText id="confirm-password-helper-text">
                    {registerErrors.confirmPassword ?? "Confirm your password"}
                  </FormHelperText>
                </FormControl>

                <FormControl
                  error={Boolean(registerErrors.turnstile)}
                  hidden={!enableTurnstile}
                >
                  <Turnstile
                    ref={turnstileRef}
                    siteKey={turnstileSiteKey}
                    options={{
                      size: "flexible",
                      theme: mode === "dark" ? "dark" : "light",
                    }}
                    onSuccess={(token) => {
                      setTurnstileToken(token);
                      setRegisterErrors((p) => ({
                        ...p,
                        turnstile: undefined,
                      }));
                    }}
                    onExpire={() => setTurnstileToken("")}
                    onError={() => {
                      setTurnstileToken("");
                      setRegisterErrors((p) => ({
                        ...p,
                        turnstile: "Verification failed, please try again",
                      }));
                    }}
                  />
                  {registerErrors.turnstile && (
                    <FormHelperText>{registerErrors.turnstile}</FormHelperText>
                  )}
                </FormControl>

                <Divider />
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={registerLoading}
                >
                  {registerLoading ? "Submitting..." : "Submit"}
                </Button>
              </Stack>
            </Grid>
          </Paper>
        </CenterGrid>
      </Grid>

      <Dialog
        open={showForgotPasswordDialog}
        onClose={closeForgotPasswordDialog}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ textAlign: "center" }}>Password Reset</DialogTitle>
        <DialogContent>
          <Stack
            component="form"
            id="forgot-password-form"
            noValidate
            spacing={2}
            sx={{ pt: 1 }}
            onSubmit={onSendResetLink}
          >
            {resetErrors.form && (
              <Alert severity="error">{resetErrors.form}</Alert>
            )}
            {resetSuccess && <Alert severity="success">{resetSuccess}</Alert>}

            {!resetSuccess && (
              <>
                <FormControl error={Boolean(resetErrors.email)}>
                  <InputLabel htmlFor="reset-email-username">
                    Email or Username
                  </InputLabel>
                  <Input
                    id="reset-email-username"
                    value={emailOrUsernameForReset}
                    onChange={(e) => {
                      setEmailOrUsernameForReset(e.target.value);
                      setResetErrors((p) => ({
                        ...p,
                        email: undefined,
                        form: undefined,
                      }));
                    }}
                    aria-describedby="reset-email-username-helper-text"
                  />
                  <FormHelperText id="reset-email-username-helper-text">
                    {resetErrors.email ??
                      "Enter your email or username to receive a password reset email"}
                  </FormHelperText>
                </FormControl>

                <FormControl
                  error={Boolean(resetErrors.turnstile)}
                  hidden={!enableTurnstile}
                >
                  <Turnstile
                    ref={resetTurnstileRef}
                    siteKey={turnstileSiteKey}
                    options={{
                      size: "flexible",
                      theme: mode === "dark" ? "dark" : "light",
                    }}
                    onSuccess={(token) => {
                      setResetTurnstileToken(token);
                      setResetErrors((p) => ({
                        ...p,
                        turnstile: undefined,
                      }));
                    }}
                    onExpire={() => setResetTurnstileToken("")}
                    onError={() => {
                      setResetTurnstileToken("");
                      setResetErrors((p) => ({
                        ...p,
                        turnstile: "Verification failed, please try again",
                      }));
                    }}
                  />
                  {resetErrors.turnstile && (
                    <FormHelperText>{resetErrors.turnstile}</FormHelperText>
                  )}
                </FormControl>
              </>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={closeForgotPasswordDialog}
            color="error"
            variant="contained"
          >
            {resetSuccess ? "Close" : "Cancel"}
          </Button>
          {!resetSuccess && (
            <Button
              type="submit"
              form="forgot-password-form"
              variant="contained"
              color="primary"
              disabled={resetLoading}
            >
              {resetLoading ? "Sending..." : "Send Reset Link"}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Login;
