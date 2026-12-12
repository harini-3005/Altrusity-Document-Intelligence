
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",

    primary: {
      main: "#1D4ED8",
      contrastText: "#FFFFFF",
    },

    secondary: {
      main: "#4F46E5",
    },

    background: {
      default: "#F5F5F4",
      paper: "#FFFFFF",
    },

    text: {
      primary: "#1C1917",
      secondary: "#57534E",
    },

    divider: "#E7E5E4",

    success: {
      main: "#15803D",
    },

    warning: {
      main: "#D97706",
    },

    error: {
      main: "#DC2626",
    },
  },

  typography: {
    fontFamily: '"Inter", "Segoe UI", sans-serif',

    h4: {
      fontWeight: 700,
    },

    h5: {
      fontWeight: 600,
    },

    h6: {
      fontWeight: 600,
    },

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
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: "10px 20px",
        },
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #E7E5E4",
          boxShadow: "none",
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

    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: "1px solid #E7E5E4",
        },
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#E7E5E4",
          },
        },
      },
    },
  },
});

export default theme;
