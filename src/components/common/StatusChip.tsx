"use client";

import Chip from "@mui/material/Chip";
import { getStatusTone } from "@/lib/statusTones";

export function StatusChip({ label }: { label: string }) {
  const tone = getStatusTone(label);
  return (
    <Chip
      label={label}
      size="small"
      sx={{
        bgcolor: tone.bg,
        color: tone.color,
        fontWeight: 700,
        height: 26,
      }}
    />
  );
}
