"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { BrandMark } from "@/components/common/BrandMark";

export function AppSplash() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        bgcolor: "#0B1220",
        color: "white",
      }}
    >
      <Box sx={{ textAlign: "center", animation: "hom-fade-up 0.6s ease" }}>
        <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
          <BrandMark size={56} />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: "-0.03em" }}>
          House of Memories
        </Typography>
        <Typography variant="body2" sx={{ color: "#94A3B8", mt: 0.5 }}>
          Preparing your studio...
        </Typography>
      </Box>
    </Box>
  );
}
