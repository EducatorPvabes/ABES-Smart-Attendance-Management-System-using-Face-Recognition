import React from "react";
import { NavLink } from "react-router-dom";
import { Drawer, List, ListItemButton, ListItemIcon, ListItemText, Box, Typography, Avatar } from "@mui/material";
import DashboardIcon from "@mui/icons-material/DashboardRounded";
import GroupIcon from "@mui/icons-material/GroupRounded";
import CameraIcon from "@mui/icons-material/CameraAltRounded";
import HowToRegIcon from "@mui/icons-material/HowToRegRounded";
import AssessmentIcon from "@mui/icons-material/AssessmentRounded";
import SettingsIcon from "@mui/icons-material/SettingsRounded";
import SchoolIcon from "@mui/icons-material/SchoolRounded";

const DRAWER_WIDTH = 260;

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: <DashboardIcon /> },
  { label: "Students", path: "/students", icon: <GroupIcon /> },
  { label: "Capture Face", path: "/register-face", icon: <CameraIcon /> },
  { label: "Attendance", path: "/attendance", icon: <HowToRegIcon /> },
  { label: "Reports", path: "/reports", icon: <AssessmentIcon /> },
];

export default function Sidebar() {
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: DRAWER_WIDTH,
          boxSizing: "border-box",
          background: "linear-gradient(180deg, #4338CA 0%, #3730A3 100%)",
          color: "#fff",
          border: "none",
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 3, py: 3 }}>
        <Avatar sx={{ bgcolor: "rgba(255,255,255,0.15)" }}>
          <SchoolIcon />
        </Avatar>
        <Box>
          <Typography variant="subtitle1" fontWeight={700} lineHeight={1.1}>
            ABES
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.8 }}>
            Smart Attendance
          </Typography>
        </Box>
      </Box>

      <List sx={{ px: 2, mt: 1 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            component={NavLink}
            to={item.path}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              color: "rgba(255,255,255,0.85)",
              "&.active": {
                bgcolor: "rgba(255,255,255,0.16)",
                color: "#fff",
                fontWeight: 600,
              },
              "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
            }}
          >
            <ListItemIcon sx={{ color: "inherit", minWidth: 40 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}

        <ListItemButton
          disabled
          sx={{ borderRadius: 2, mt: 2, color: "rgba(255,255,255,0.4)" }}
        >
          <ListItemIcon sx={{ color: "inherit", minWidth: 40 }}>
            <SettingsIcon />
          </ListItemIcon>
          <ListItemText primary="Settings (coming soon)" />
        </ListItemButton>
      </List>
    </Drawer>
  );
}

export { DRAWER_WIDTH };
