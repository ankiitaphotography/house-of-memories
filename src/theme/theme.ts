"use client";

import { createTheme } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Palette {
    sidebar: {
      bg: string;
      text: string;
      muted: string;
      hover: string;
      active: string;
    };
  }
  interface PaletteOptions {
    sidebar?: {
      bg: string;
      text: string;
      muted: string;
      hover: string;
      active: string;
    };
  }
}

export const theme = createTheme({
  breakpoints: {
    values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 },
  },
  palette: {
    mode: "light",
    primary: {
      main: "#0B1220",
      light: "#1C2740",
      dark: "#070B14",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#5B9AFF",
      light: "#93C0FF",
      dark: "#3B82F6",
      contrastText: "#FFFFFF",
    },
    success: { main: "#22C55E" },
    warning: { main: "#F59E0B" },
    error: { main: "#EF4444" },
    info: { main: "#3B82F6" },
    background: {
      default: "#FFFFFF",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#111827",
      secondary: "#6B7280",
    },
    divider: "#EEF0F5",
    sidebar: {
      bg: "#0B1220",
      text: "#F8FAFC",
      muted: "#94A3B8",
      hover: "#161E2E",
      active: "#F3F4F6",
    },
  },
  typography: {
    fontFamily: "var(--font-jakarta), 'Segoe UI', sans-serif",
    h1: { fontWeight: 700, letterSpacing: "-0.03em" },
    h2: { fontWeight: 700, letterSpacing: "-0.03em" },
    h3: { fontWeight: 700, letterSpacing: "-0.02em" },
    h4: { fontWeight: 700, letterSpacing: "-0.02em", fontSize: "1.75rem" },
    h5: { fontWeight: 700, letterSpacing: "-0.02em", fontSize: "1.35rem" },
    h6: { fontWeight: 700, letterSpacing: "-0.02em", fontSize: "1.05rem" },
    subtitle1: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
  shadows: [
    "none",
    "0 1px 2px rgba(15, 23, 42, 0.04)",
    "0 6px 18px rgba(15, 23, 42, 0.05)",
    "0 12px 28px rgba(15, 23, 42, 0.06)",
    "0 20px 40px rgba(15, 23, 42, 0.08)",
    ...Array(20).fill("0 12px 28px rgba(15, 23, 42, 0.06)"),
  ] as unknown as ReturnType<typeof createTheme>["shadows"],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { overflowX: "hidden" },
        body: {
          backgroundColor: "#FFFFFF",
          overflowX: "hidden",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingInline: 16,
          paddingBlock: 8,
          boxShadow: "none",
          "&:hover": { boxShadow: "none" },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
          border: "none",
        },
      },
    },
    MuiTextField: {
      defaultProps: { size: "medium" },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          whiteSpace: "nowrap",
        },
      },
    },
  },
});
