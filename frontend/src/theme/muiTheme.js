import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#E53935",
      light: "#FF6F60",
      dark: "#AB000D",
      contrastText: "#fff",
    },
    secondary: {
      main: "#FF7043",
      light: "#FFA270",
      dark: "#C63F17",
      contrastText: "#fff",
    },
    background: {
      default: "#F5F5F5",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#212121",
      secondary: "#757575",
    },
    success: { main: "#4CAF50" },
    warning: { main: "#FF9800" },
    error: { main: "#E53935" },
    info: { main: "#2196F3" },
  },
  typography: {
    fontFamily: "'Inter', sans-serif",
    h1: { fontWeight: 800 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "10px",
          padding: "10px 24px",
          fontWeight: 600,
          boxShadow: "none",
          "&:hover": { boxShadow: "0 4px 15px rgba(229,57,53,0.3)" },
        },
        containedPrimary: {
          background: "linear-gradient(135deg, #E53935, #FF5722)",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: "12px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
          "&:hover": { boxShadow: "0 8px 30px rgba(229,57,53,0.12)" },
          transition: "box-shadow 0.2s ease",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: "10px",
            "&:hover fieldset": { borderColor: "#E53935" },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: "8px", fontWeight: 500 },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: { borderRight: "none", boxShadow: "4px 0 20px rgba(0,0,0,0.08)" },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { fontWeight: 700, backgroundColor: "#FAFAFA" },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 600 },
      },
    },
  },
});

export default theme;
