import React from "react";
import { Card, CardContent, Box, Typography, Avatar } from "@mui/material";

export default function StatCard({ icon, label, value, color = "primary.main", suffix = "" }) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Avatar sx={{ bgcolor: `${color}`, width: 52, height: 52 }}>{icon}</Avatar>
        <Box>
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
          <Typography variant="h5" fontWeight={700}>
            {value}
            {suffix}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
