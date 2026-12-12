
import { Box } from "@mui/material";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

export default function Layout() {
  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "#F5F5F4",
      }}
    >
      <Sidebar />

      <Box
        sx={{
          ml: "260px",
          width: "calc(100% - 260px)",
          minWidth: 0,
          minHeight: "100vh",
        }}
      >
        <Navbar />

        <Box
          component="main"
          sx={{
            p: { xs: 2, md: 4 },
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
