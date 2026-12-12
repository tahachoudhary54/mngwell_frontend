"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider, createTheme } from "@mui/material/styles";

const mngWellTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#1557E8",
      dark: "#071A42",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#071A42",
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#F8F9FC",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#071A42",
      secondary: "#747B89",
    },
    divider: "rgba(7, 26, 66, 0.12)",
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily: "var(--font-inter-tight), ui-sans-serif, system-ui, sans-serif",
    button: {
      textTransform: "none",
      fontWeight: 500,
    },
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: "none",
          transitionProperty: "color, border-color, background-color",
          transitionDuration: "220ms, 220ms, 220ms",
          transitionTimingFunction: "cubic-bezier(0.45, 0, 0.55, 1)",
          "& .MuiButton-endIcon": {
            transition: "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
          },
          "&:hover .MuiButton-endIcon, &:focus-visible .MuiButton-endIcon": {
            transform: "translateX(4px)",
          },
          "& .MuiButton-startIcon": {
            transition: "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
          },
          "&:hover .MuiButton-startIcon, &:focus-visible .MuiButton-startIcon": {
            transform: "translateX(-2px)",
          },
          "@media (prefers-reduced-motion: reduce)": {
            transition: "none",
            "& .MuiButton-endIcon, & .MuiButton-startIcon": {
              transition: "none",
            },
          },
        },
      },
    },
  },
});

export function MuiThemeProvider({ children }) {
  return (
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <ThemeProvider theme={mngWellTheme}>{children}</ThemeProvider>
    </AppRouterCacheProvider>
  );
}

