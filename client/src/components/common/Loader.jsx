import React from "react";
import { Box, CircularProgress, Typography } from "@mui/material";

export default function Loader({ label = "Loading..." }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5, py: 6 }}>
      <CircularProgress />
      <Typography color="text.secondary" variant="body2">
        {label}
      </Typography>
    </Box>
  );
}
