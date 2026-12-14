import {
  Container,
  createTheme,
  CssBaseline,
  ThemeProvider,
} from "@mui/material";
import { deDE, enUS, plPL } from "@mui/material/locale";
import Navbar from "./components/Navbar.tsx";
import { darkTheme, lightTheme } from "./themes.ts";
import { Navigate, Route, Routes } from "react-router";
import Home from "./pages/Home.tsx";
import Login from "./pages/Login.tsx";
import useUserStoreShallow from "./stores/userState.ts";
import usePageStoreShallow from "./stores/pageState.ts";
import Dashboard from "./pages/Dashboard.tsx";
import Settings from "./pages/Settings.tsx";
import { LoadingScreen } from "./components/LoadingScreen.tsx";
import { showLoadingScreenWhen } from "./helpers/loadingScreenHelper.ts";
import { useEffect, useMemo, useState } from "react";
import ResetPassword from "./pages/ResetPassword.tsx";
import SpaceMailbox from "./pages/dashboard/SpaceMailbox.tsx";
import SpaceData from "./pages/dashboard/SpaceData.tsx";
import SpaceAccess from "./pages/dashboard/SpaceAccess.tsx";
import MySpaces from "./pages/dashboard/MySpaces.tsx";
import CreateSpace from "./pages/dashboard/CreateSpace.tsx";
import ManageUsers from "./pages/dashboard/ManageUsers.tsx";
import Hangfire from "./pages/dashboard/Hangfire.tsx";
import AppConfiguration from "./pages/dashboard/AppConfiguration.tsx";
import AllSpaces from "./pages/dashboard/AllSpaces.tsx";
import SpaceCvTracker from "./pages/dashboard/SpaceCvTracker.tsx";
import { useTranslation } from "react-i18next";
import { normalizeLanguage, type SupportedLanguage } from "./i18n/language.ts";

const MUI_LOCALES: Record<SupportedLanguage, typeof enUS> = {
  en: enUS,
  de: deDE,
  pl: plPL,
};

function App() {
  const [initLoad, setInitLoad] = useState<boolean>(false);
  const { i18n } = useTranslation();
  const language = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);

  const theme = useMemo(
    () =>
      createTheme(
        {
          colorSchemes: {
            light: lightTheme,
            dark: darkTheme,
          },
        },
        MUI_LOCALES[language],
      ),
    [language],
  );

  const [fetchLoginData, isLoggedIn, isOp] = useUserStoreShallow((state) => [
    state.fetchLoginData,
    state.isLoggedIn,
    state.isOp,
  ]);
  const [fetchPublicSettings, loadingScreenHolders] = usePageStoreShallow(
    (state) => [
      state.fetchPublicSettings,
      state.loadingScreenHolders,
      state.addLoadingScreenHolder,
      state.removeLoadingScreenHolder,
    ],
  );

  useEffect(() => {
    showLoadingScreenWhen("loadMain", async () => {
      try {
        await Promise.all([fetchPublicSettings(), fetchLoginData()]);
      } finally {
        setInitLoad(true);
      }
    });
  }, [fetchPublicSettings, fetchLoginData]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme={true} />
      <Container
        sx={{ minWidth: "100%", maxWidth: "100%", width: "100%" }}
        disableGutters={true}
      >
        <Navbar showProfile={initLoad} />
        <Container
          className={"animate__animated animate__fadeIn"}
          sx={{
            minWidth: "95%",
            maxWidth: "95%",
            width: "95%",
            py: 2,
            mt: 2,
          }}
          disableGutters={true}
        >
          {initLoad && (
            <Routes>
              <Route path="/" element={<Home />} />
              {!isLoggedIn && (
                <>
                  <Route path="/login" element={<Login />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                </>
              )}
              {isLoggedIn && (
                <>
                  <Route path="/dashboard" element={<Dashboard />}>
                    <Route
                      index
                      element={<Navigate to="my-spaces" replace />}
                    />

                    <Route
                      path="space/:spaceId/cv-tracker"
                      element={<SpaceCvTracker />}
                    />
                    <Route
                      path="space/:spaceId/mailbox"
                      element={<SpaceMailbox />}
                    />
                    <Route path="space/:spaceId/data" element={<SpaceData />} />
                    <Route
                      path="space/:spaceId/access"
                      element={<SpaceAccess />}
                    />

                    <Route path="my-spaces" element={<MySpaces />} />
                    <Route path="spaces/new" element={<CreateSpace />} />

                    <Route
                      path="all-spaces"
                      element={
                        isOp ? (
                          <AllSpaces />
                        ) : (
                          <Navigate to="/dashboard/my-spaces" replace />
                        )
                      }
                    />
                    <Route
                      path="users"
                      element={
                        isOp ? (
                          <ManageUsers />
                        ) : (
                          <Navigate to="/dashboard/my-spaces" replace />
                        )
                      }
                    />
                    <Route
                      path="hangfire"
                      element={
                        isOp ? (
                          <Hangfire />
                        ) : (
                          <Navigate to="/dashboard/my-spaces" replace />
                        )
                      }
                    />
                    <Route
                      path="app-configuration"
                      element={
                        isOp ? (
                          <AppConfiguration />
                        ) : (
                          <Navigate to="/dashboard/my-spaces" replace />
                        )
                      }
                    />
                  </Route>

                  <Route path="/settings" element={<Settings />} />
                </>
              )}
              <Route
                path="*"
                element={
                  <Navigate to={isLoggedIn ? "/dashboard" : "/login"} replace />
                }
              />
            </Routes>
          )}
        </Container>
        {loadingScreenHolders.length > 0 && <LoadingScreen />}
      </Container>
    </ThemeProvider>
  );
}

export default App;
