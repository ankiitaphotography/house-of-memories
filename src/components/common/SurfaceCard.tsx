"use client";

import Paper from "@mui/material/Paper";
import type { PaperProps } from "@mui/material/Paper";

export function SurfaceCard({ sx, ...props }: PaperProps) {
  return (
    <Paper
      elevation={0}
      {...props}
      sx={{
        p: { xs: 2, md: 2.5 },
        borderRadius: 2.5,
        border: "none",
        bgcolor: "background.paper",
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.045)",
        minWidth: 0,
        ...sx,
      }}
    />
  );
}
