import {
  Alert,
  Avatar,
  Button,
  Checkbox,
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
} from "@mui/material";
import * as React from "react";
import { postAuthUpdateCredentials, postAvatarSetUserAvatar } from "../api";
import CenterGrid from "../components/CenterGrid";
import useUserStoreShallow from "../stores/userState.ts";
import AvatarCropper, {
  type AvatarCropperHandle,
} from "../components/AvatarCropper";
import showLoadingScreenWhenAsync from "../helpers/loadingScreenHelper.ts";
import { useTranslation } from "react-i18next";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const Settings = () => {
  const { t } = useTranslation();
  const [avatar, username, email, fetchLoginData, login] = useUserStoreShallow(
    (state) => [
      state.avatar,
      state.username,
      state.email,
      state.fetchLoginData,
      state.login,
    ],
  );
  const [newAvatar, setNewAvatar] = React.useState<File | null>(null);
  const [alertMessage, setAlertMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );
  const [usernameField, setUsernameField] = React.useState<string>(
    username || "",
  );
  const [emailField, setEmailField] = React.useState<string>(email || "");
  const [oldPassword, setOldPassword] = React.useState<string>("");
  const [newPassword, setNewPassword] = React.useState<string>("");
  const [confirmPassword, setConfirmPassword] = React.useState<string>("");
  const [enablePasswordChange, setEnablePasswordChange] =
    React.useState<boolean>(false);

  const cropperRef = React.useRef<AvatarCropperHandle>(null);

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setNewAvatar(event.target.files[0]);
    }
  };

  const handleSave = async () => {
    setAlertMessage(null);
    setSuccessMessage(null);
    const username = usernameField.trim();
    const emailValue = emailField.trim();
    if (username.length < 3) {
      setAlertMessage(t("common.validation.usernameMin"));
      return;
    }
    if (!EMAIL_REGEX.test(emailValue)) {
      setAlertMessage(t("common.validation.emailInvalid"));
      return;
    }
    if (!oldPassword) {
      setAlertMessage(t("settings.currentPasswordRequired"));
      return;
    }
    if (enablePasswordChange) {
      if (newPassword.length < 8) {
        setAlertMessage(t("common.validation.passwordMin"));
        return;
      }
      if (newPassword !== confirmPassword) {
        setAlertMessage(t("common.validation.passwordMismatch"));
        return;
      }
    }

    await showLoadingScreenWhenAsync("saveCredentials", async () => {
      const { data, error } = await postAuthUpdateCredentials({
        body: {
          username,
          email: emailValue,
          password: oldPassword,
          newPassword: enablePasswordChange ? newPassword : null,
        },
      });
      if (error) {
        setAlertMessage(
          (error as { detail?: string | null }).detail ||
            t("settings.updateFailed"),
        );
        return;
      }
      if (!data?.success) {
        setAlertMessage(data?.resultMessage || t("settings.updateFailed"));
        return;
      }
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setEnablePasswordChange(false);
      if (data.newToken) {
        login(data.newToken);
      } else {
        await fetchLoginData();
      }
      setSuccessMessage(data.resultMessage || t("settings.updateSuccess"));
    });
  };

  const handleSaveAvatar = async () => {
    await showLoadingScreenWhenAsync("saveAvatar", async () => {
      const blob = await cropperRef.current?.getCroppedBlob();
      if (!blob) return;
      const { error } = await postAvatarSetUserAvatar({
        body: {
          avatarFile: new File([blob], "avatar.png", { type: "image/png" }),
        },
      });
      if (!error) {
        setNewAvatar(null);
        await fetchLoginData();
        window.location.reload();
      } else {
        setAlertMessage(t("settings.avatarSaveFailed"));
      }
    });
  };

  const cancelAvatarChange = () => {
    setNewAvatar(null);
  };

  return (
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
          <Grid size={12}>
            <Stack spacing={2} sx={{ px: 4, py: 2 }}>
              <Typography
                variant="h4"
                component="h4"
                sx={{ textAlign: "center" }}
              >
                {t("settings.title")}
              </Typography>
              {alertMessage && <Alert severity="error">{alertMessage}</Alert>}
              {successMessage && (
                <Alert severity="success">{successMessage}</Alert>
              )}
              <Grid container spacing={4}>
                <Grid size={6}>
                  <Stack spacing={2}>
                    <Stack spacing={1}>
                      {(newAvatar && (
                        <AvatarCropper ref={cropperRef} image={newAvatar} />
                      )) || (
                        <Avatar
                          alt={username || ""}
                          src={avatar || ""}
                          variant="rounded"
                          sx={{
                            width: 200,
                            height: 200,
                            mx: "auto",
                            alignSelf: "center",
                          }}
                        />
                      )}
                      <Typography
                        variant="caption"
                        component="h6"
                        sx={{ textAlign: "center" }}
                      >
                        {newAvatar
                          ? t("settings.newAvatarPreview")
                          : t("settings.currentAvatar")}
                      </Typography>
                    </Stack>
                    <Stack spacing={1}>
                      <Typography variant="subtitle1" component="p">
                        {t("settings.uploadNewAvatar")}
                      </Typography>
                      <FormControl>
                        <Input
                          id="avatar-upload"
                          type="file"
                          onChange={handleAvatarUpload}
                        />
                        <FormHelperText>
                          {t("settings.maxAvatarSize")}
                        </FormHelperText>
                      </FormControl>
                    </Stack>
                    {newAvatar && (
                      <>
                        <Divider />
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={handleSaveAvatar}
                        >
                          {t("settings.updateAvatar")}
                        </Button>
                        <Button
                          variant="contained"
                          color="error"
                          onClick={cancelAvatarChange}
                        >
                          {t("common.actions.cancel")}
                        </Button>
                      </>
                    )}
                  </Stack>
                </Grid>
                <Grid size={6}>
                  <Stack spacing={2}>
                    <FormControl>
                      <InputLabel htmlFor="username">
                        {t("settings.username")}
                      </InputLabel>
                      <Input
                        id="username"
                        value={usernameField}
                        onChange={(e) => setUsernameField(e.target.value)}
                      />
                    </FormControl>
                    <FormControl>
                      <InputLabel htmlFor="email">
                        {t("settings.email")}
                      </InputLabel>
                      <Input
                        id="email"
                        value={emailField}
                        onChange={(e) => setEmailField(e.target.value)}
                      />
                    </FormControl>
                    <FormControl>
                      <InputLabel htmlFor="password">
                        {enablePasswordChange
                          ? t("settings.oldPassword")
                          : t("settings.currentPassword")}
                      </InputLabel>
                      <Input
                        id="password"
                        type="password"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                      />
                    </FormControl>
                    <FormControl>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={enablePasswordChange}
                            onChange={(e) =>
                              setEnablePasswordChange(e.target.checked)
                            }
                          />
                        }
                        label={t("settings.changePassword")}
                      />
                    </FormControl>
                    {enablePasswordChange && (
                      <>
                        <FormControl>
                          <InputLabel htmlFor="new-password">
                            {t("settings.newPassword")}
                          </InputLabel>
                          <Input
                            id="new-password"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                          />
                        </FormControl>
                        <FormControl>
                          <InputLabel htmlFor="confirm-new-password">
                            {t("settings.confirmNewPassword")}
                          </InputLabel>
                          <Input
                            id="confirm-new-password"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                          />
                        </FormControl>
                      </>
                    )}
                    <Divider />
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={handleSave}
                    >
                      {t("settings.save")}
                    </Button>
                  </Stack>
                </Grid>
              </Grid>
            </Stack>
          </Grid>
        </Paper>
      </CenterGrid>
    </Grid>
  );
};

export default Settings;
