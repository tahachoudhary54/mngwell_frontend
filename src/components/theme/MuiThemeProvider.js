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
          position: "relative",
          overflow: "hidden",
          isolation: "isolate",
          borderRadius: 8,
          boxShadow: "none",
          transitionProperty: "color, border-color, background-color, transform",
          transitionDuration: "380ms, 450ms, 450ms, 450ms",
          transitionTimingFunction: "cubic-bezier(0.45, 0, 0.55, 1)",
          transitionDelay: "420ms, 0ms, 0ms, 0ms",
          "&:hover, &:focus-visible": {
            transitionDelay: "160ms, 0ms, 0ms, 0ms",
          },
          "&::before": {
            content: '""',
            position: "absolute",
            left: "-40%",
            top: "102%",
            width: "180%",
            height: "420%",
            borderRadius: "42% 46% 40% 44%",
            zIndex: -1,
            transform: "translate3d(-6%, 0%, 0) rotate(-3deg)",
            transition: "transform 900ms cubic-bezier(0.45, 0, 0.55, 1)",
            pointerEvents: "none",
          },
          "&::after": {
            content: '""',
            position: "absolute",
            left: "-35%",
            top: "106%",
            width: "175%",
            height: "420%",
            borderRadius: "46% 38% 44% 40%",
            zIndex: -1,
            opacity: 0.55,
            transform: "translate3d(5%, 0%, 0) rotate(3deg)",
            transition: "transform 1100ms cubic-bezier(0.45, 0, 0.55, 1)",
            pointerEvents: "none",
          },
          "&:hover::before, &:focus-visible::before": {
            transform: "translate3d(0%, -56%, 0) rotate(6deg)",
          },
          "&:hover::after, &:focus-visible::after": {
            transform: "translate3d(-2%, -54%, 0) rotate(-5deg)",
          },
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
            "&::before, &::after": {
              transition: "none",
            },
            "& .MuiButton-endIcon, & .MuiButton-startIcon": {
              transition: "none",
            },
          },
        },
        contained: {
          "&::before": {
            backgroundColor: "rgba(13, 46, 122, 0.55)",
          },
          "&::after": {
            backgroundColor: "rgba(21, 87, 232, 0.4)",
          },
        },
        outlined: {
          "&::before": {
            backgroundColor: "#0D2E7A",
          },
          "&::after": {
            backgroundColor: "#1557E8",
          },
          "&:hover, &:focus-visible": {
            color: "#FFFFFF",
            borderColor: "#0D2E7A",
          },
        },
        text: {
          "&::before, &::after": {
            backgroundColor: "rgba(7, 26, 66, 0.14)",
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

