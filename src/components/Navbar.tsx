import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  useColorScheme,
} from "@mui/material";
import useUserStoreShallow from "../stores/userState.ts";
import logo from "../assets/logo.png";
import {
  DarkMode,
  Language as LanguageIcon,
  LightMode,
} from "@mui/icons-material";
import { useState } from "react";
import { useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import {
  changeLanguage,
  SUPPORTED_LANGUAGES,
  normalizeLanguage,
} from "../i18n/index.ts";

export const Navbar = ({ showProfile = false }: { showProfile: boolean }) => {
  const [anchorElAvatar, setAnchorElAvatar] = useState<null | HTMLElement>(
    null,
  );
  const [anchorElLanguage, setAnchorElLanguage] = useState<null | HTMLElement>(
    null,
  );
  const { t, i18n } = useTranslation();
  const language = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);

  const { mode, setMode } = useColorScheme();
  const isDarkMode = mode === "dark";

  const { pathname } = useLocation();
  const isLoginPage = pathname === "/login";

  const [username, avatar, isLoggedIn, logout] = useUserStoreShallow(
    (state) => [state.username, state.avatar, state.isLoggedIn, state.logout],
  );

  const switchTheme = () => {
    setMode(mode === "light" ? "dark" : "light");
  };

  const openAvatarMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElAvatar(event.currentTarget);
  };

  const closeAvatarMenu = () => {
    setAnchorElAvatar(null);
  };

  const handleLogout = () => {
    logout();
    closeAvatarMenu();
    window.location.href = "/";
  };

  const handleSettings = () => {
    closeAvatarMenu();
    window.location.href = "/settings";
  };

  const openLanguageMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElLanguage(event.currentTarget);
  };

  const closeLanguageMenu = () => {
    setAnchorElLanguage(null);
  };

  const handleLanguageSelect = (
    code: (typeof SUPPORTED_LANGUAGES)[number]["code"],
  ) => {
    closeLanguageMenu();
    void changeLanguage(code);
  };

  return (
    <AppBar position="sticky">
      <Container maxWidth="xl">
        <Toolbar disableGutters={true}>
          <img src={logo} alt="Logo" style={{ height: "3.5rem" }} />
          <Typography
            variant="h6"
            noWrap={true}
            color={isDarkMode ? "#9b842e" : "inherit"}
            component="a"
            sx={{
              color: isDarkMode ? "#9b842e" : "inherit",
              flexGrow: 1,
              ml: 2,
              fontFamily: "chalkduster",
              fontWeight: 400,
              letterSpacing: ".1rem",
              userSelect: "none",
              textDecoration: "none",
              "&:visited": {
                color: isDarkMode ? "#9b842e" : "inherit",
              },
            }}
            href={isLoginPage ? "/" : "/login"}
          >
            HIRE ME!
          </Typography>
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              justifyContent: "flex-end",
              gap: 1.5,
            }}
          >
            {showProfile && !isLoggedIn && !isLoginPage && (
              <Button
                variant="contained"
                color="primary"
                style={{
                  borderRadius: "8px",
                  borderColor: "whitesmoke",
                  border: "1px solid",
                }}
                size={"small"}
                href="/login"
              >
                {t("common.signIn")}
              </Button>
            )}
            {showProfile && isLoggedIn && (
              <>
                <IconButton onClick={openAvatarMenu} sx={{ p: 0 }}>
                  <Avatar src={avatar || ""} alt={username || ""} />
                </IconButton>
                <Menu
                  sx={{ mt: "45px" }}
                  anchorEl={anchorElAvatar}
                  anchorOrigin={{
                    vertical: "top",
                    horizontal: "right",
                  }}
                  keepMounted
                  transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                  }}
                  open={Boolean(anchorElAvatar)}
                  onClose={closeAvatarMenu}
                >
                  <MenuItem disabled={true}>
                    <Typography>{username}</Typography>
                  </MenuItem>
                  <MenuItem onClick={handleSettings}>
                    {t("common.settings")}
                  </MenuItem>
                  <MenuItem onClick={handleLogout}>
                    {t("common.logout")}
                  </MenuItem>
                </Menu>
              </>
            )}

            <IconButton
              onClick={openLanguageMenu}
              aria-label={t("common.languageChange")}
              title={t("common.languageChange")}
            >
              <LanguageIcon color={isDarkMode ? "inherit" : "secondary"} />
            </IconButton>
            <Menu
              anchorEl={anchorElLanguage}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              open={Boolean(anchorElLanguage)}
              onClose={closeLanguageMenu}
            >
              {SUPPORTED_LANGUAGES.map((option) => (
                <MenuItem
                  key={option.code}
                  selected={option.code === language}
                  onClick={() => handleLanguageSelect(option.code)}
                >
                  {option.nativeLabel}
                </MenuItem>
              ))}
            </Menu>

            <IconButton onClick={switchTheme}>
              {mode === "light" && <LightMode color={"secondary"} />}
              {mode === "dark" && <DarkMode color={"inherit"} />}
            </IconButton>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
