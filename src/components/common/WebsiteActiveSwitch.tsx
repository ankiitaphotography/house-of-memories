"use client";

import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";

/** Toggles whether a website event / category is shown on the public packages pages. */
export function WebsiteActiveSwitch({
  active,
  onChange,
}: {
  active: boolean;
  onChange: (active: boolean) => void;
}) {
  return (
    <Stack
      direction="row"
      spacing={0.25}
      onClick={(event) => event.stopPropagation()}
      sx={{ flexShrink: 0, alignItems: "center" }}
    >
      <Switch
        size="small"
        checked={active}
        onChange={(_, checked) => onChange(checked)}
        aria-label={active ? "Set inactive on website" : "Set active on website"}
      />
      <Typography
        variant="caption"
        sx={{ fontWeight: 700, color: active ? "success.main" : "text.secondary", whiteSpace: "nowrap" }}
      >
        {active ? "Active" : "Inactive"}
      </Typography>
    </Stack>
  );
}