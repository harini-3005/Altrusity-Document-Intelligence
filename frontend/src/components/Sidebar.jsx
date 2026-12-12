
import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
} from "@mui/material";

import {
  LayoutDashboard,
  UploadCloud,
  Files,
  MessageSquare,
  BrainCircuit,
  GitCompare,
  ScanEye,
  FileText,
} from "lucide-react";

import { NavLink, useLocation } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Upload Documents", path: "/upload", icon: UploadCloud },
  { name: "Document Library", path: "/documents", icon: Files },
  { name: "AI Assistant", path: "/assistant", icon: MessageSquare },
  { name: "Intelligence", path: "/intelligence", icon: BrainCircuit },
  { name: "Comparison", path: "/comparison", icon: GitCompare },
  { name: "Visual Analysis", path: "/visual", icon: ScanEye },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <Box
      sx={{
        width: 260,
        height: "100vh",
        bgcolor: "#FFFFFF",
        borderRight: "1px solid #E7E5E4",
        position: "fixed",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
      }}
    >
      <Box sx={{ p: 3, display: "flex", gap: 1.5, alignItems: "center" }}>
        <Box
          sx={{
            bgcolor: "#1D4ED8",
            color: "#FFFFFF",
            p: 1.2,
            borderRadius: 2,
            display: "flex",
          }}
        >
          <FileText size={26} />
        </Box>

        <Box>
          <Typography variant="h6" fontWeight={700}>
            Altrusity
          </Typography>

          <Typography variant="caption" color="text.secondary">
            Document Intelligence
          </Typography>
        </Box>
      </Box>

      <Divider />

      <Typography
        variant="caption"
        sx={{
          px: 3,
          pt: 3,
          pb: 1,
          fontWeight: 700,
          letterSpacing: 1,
          color: "#57534E",
        }}
      >
        WORKSPACE
      </Typography>

      <List sx={{ px: 1.5 }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;

          return (
            <ListItemButton
              key={item.path}
              component={NavLink}
              to={item.path}
              selected={active}
              sx={{
                mb: 0.8,
                borderRadius: 2,
                color: active ? "#1D4ED8" : "#57534E",

                "&.Mui-selected": {
                  bgcolor: "#EFF6FF",
                },

                "&.Mui-selected:hover": {
                  bgcolor: "#DBEAFE",
                },

                "&:hover": {
                  bgcolor: "#F5F5F4",
                },
              }}
            >
              <ListItemIcon
                sx={{ minWidth: 38, color: "inherit" }}
              >
                <Icon size={20} />
              </ListItemIcon>

              <ListItemText
  primary={item.name}
  slotProps={{
    primary: {
      fontSize: 14,
      fontWeight: active ? 600 : 500,
    },
  }}
/>
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ mt: "auto", p: 2 }}>
        <Box
          sx={{
            bgcolor: "#F5F5F4",
            border: "1px solid #E7E5E4",
            borderRadius: 2,
            p: 2,
          }}
        >
          <Typography variant="body2" fontWeight={600}>
            AI-Powered Workspace
          </Typography>

          <Typography variant="caption" color="text.secondary">
            Analyze smarter with Gemini AI.
          </Typography>
        </Box>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", mt: 2, textAlign: "center" }}
        >
          Altrusity AI · v1.0
        </Typography>
      </Box>
    </Box>
  );
}
