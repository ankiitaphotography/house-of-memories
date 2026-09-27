"use client";

import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import { getStatusTone } from "@/lib/statusTones";

interface StatusTabsProps<T extends string> {
  value: T | "All";
  options: T[];
  counts: Record<string, number>;
  onChange: (value: T | "All") => void;
}

export function StatusTabs<T extends string>({ value, options, counts, onChange }: StatusTabsProps<T>) {
  const selectedTone = getStatusTone(value);

  return (
    <Tabs
      value={value}
      onChange={(_, next) => onChange(next)}
      variant="scrollable"
      scrollButtons="auto"
      allowScrollButtonsMobile
      sx={{
        mb: 2,
        minHeight: 44,
        "& .MuiTabs-indicator": {
          bgcolor: selectedTone.color,
        },
        "& .MuiTab-root": {
          textTransform: "none",
          fontWeight: 700,
          minHeight: 40,
          px: 1.5,
          mr: 0.5,
          borderRadius: 2,
        },
      }}
    >
      {["All", ...options].map((option) => {
        const tone = getStatusTone(option);
        return (
          <Tab
            key={option}
            value={option}
            label={`${option} (${counts[option] ?? 0})`}
            sx={{
              color: `${tone.color} !important`,
              bgcolor: tone.bg,
              opacity: option === value ? 1 : 0.72,
              "&.Mui-selected": {
                color: `${tone.color} !important`,
                bgcolor: tone.bg,
                opacity: 1,
              },
            }}
          />
        );
      })}
    </Tabs>
  );
}
