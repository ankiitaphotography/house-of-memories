"use client";

import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";

export function RouteLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <Box
      sx={{
        minHeight: "50dvh",
        display: "grid",
        placeItems: "center",
        px: 2,
        py: 8,
      }}
    >
      <Box sx={{ textAlign: "center" }}>
        <CircularProgress size={32} thickness={4} sx={{ color: "#0B1220", mb: 1.5 }} />
        <Typography sx={{ fontWeight: 700, letterSpacing: "-0.02em" }}>{label}</Typography>
      </Box>
    </Box>
  );
}
