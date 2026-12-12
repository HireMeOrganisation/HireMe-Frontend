import {
  Container,
  createTheme,
  CssBaseline,
  ThemeProvider,
} from "@mui/material";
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
import { useEffect, useState } from "react";
import ResetPassword from "./pages/ResetPassword.tsx";

const theme = createTheme({
  colorSchemes: {
    light: lightTheme,
    dark: darkTheme,
  },
});

function App() {
  const [initLoad, setInitLoad] = useState<boolean>(false);

  const [fetchLoginData, isLoggedIn] = useUserStoreShallow((state) => [
    state.fetchLoginData,
    state.isLoggedIn,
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
                  <Route path="/dashboard" element={<Dashboard />} />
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
