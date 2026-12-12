
import {
  Box,
  Typography,
  Avatar,
  Chip,
} from "@mui/material";

import { Sparkles } from "lucide-react";
import { useLocation } from "react-router-dom";

const pageNames = {
  "/": "Dashboard",
  "/upload": "Upload Documents",
  "/documents": "Document Library",
  "/assistant": "AI Assistant",
  "/intelligence": "Document Intelligence",
  "/comparison": "Document Comparison",
  "/visual": "Visual Analysis",
};

export default function Navbar() {
  const location = useLocation();

  return (
    <Box
      component="header"
      sx={{
        height: 72,
        bgcolor: "#FFFFFF",
        borderBottom: "1px solid #E7E5E4",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: 4,
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography color="text.secondary" variant="body2">
          Workspace
        </Typography>

        <Typography color="text.secondary">/</Typography>

        <Typography fontWeight={600} variant="body2">
          {pageNames[location.pathname] || "Dashboard"}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Chip
          icon={<Sparkles size={15} />}
          label="Gemini AI"
          size="small"
          sx={{
            bgcolor: "#EEF2FF",
            color: "#4F46E5",
            fontWeight: 600,
            "& .MuiChip-icon": {
              color: "#4F46E5",
            },
          }}
        />

        <Avatar
          sx={{
            width: 36,
            height: 36,
            bgcolor: "#DBEAFE",
            color: "#1D4ED8",
            fontWeight: 700,
          }}
        >
          H
        </Avatar>
      </Box>
    </Box>
  );
}
