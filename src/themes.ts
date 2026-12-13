import { createTheme } from "@mui/material/styles";

export const lightTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#1E275C",
      light: "#717698",
      dark: "#13193A",
      contrastText: "#FAFAFA",
    },
    secondary: {
      main: "#9B842E",
      light: "#C0B17B",
      dark: "#62531D",
      contrastText: "#FAFAFA",
    },
    background: {
      default: "#EDEEF2",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#0B0C13",
      secondary: "#676876",
    },
    divider: "#9A9EB6",
  },
});

export const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#9AA3E6",
      light: "#C3C9F2",
      dark: "#6C76C4",
      contrastText: "#0E1120",
    },
    secondary: {
      main: "#AD9B54",
      light: "#D2C8A1",
      dark: "#7E6C26",
      contrastText: "#FAFAFA",
    },
    background: {
      default: "#0E1120",
      paper: "#1A1D2B",
    },
    text: {
      primary: "#EBEBEF",
      secondary: "#8F909F",
    },
    divider: "#252735",
  },
});