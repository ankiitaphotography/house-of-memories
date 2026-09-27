"use client";

import Box from "@mui/material/Box";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        display: "grid",
        placeItems: "center",
        background: "linear-gradient(160deg, #5B9AFF 0%, #3B82F6 55%, #1C2740 100%)",
        boxShadow: "0 10px 24px rgba(91, 154, 255, 0.28)",
        color: "white",
      }}
    >
      <PhotoCameraRoundedIcon sx={{ fontSize: size * 0.52 }} />
    </Box>
  );
}
