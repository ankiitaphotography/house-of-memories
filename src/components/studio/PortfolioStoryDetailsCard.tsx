"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { PORTFOLIO_ALBUM_TYPES, PORTFOLIO_DRONE_OPTIONS } from "@/data/forms";
import type { PortfolioEntry } from "@/types";

interface PortfolioStoryDetailsCardProps {
  entry: PortfolioEntry;
  categoryNames: string[];
  onSave: (values: Record<string, string>) => void;
}

function toValues(entry: PortfolioEntry) {
  return {
    event_date: entry.event_date,
    location: entry.location,
    category: entry.category,
    photography_team: entry.photography_team,
    cinematography_team: entry.cinematography_team,
    drone: entry.drone ? "Yes" : "No",
    album_type: entry.album_type || "Regular Album",
  };
}

export function PortfolioStoryDetailsCard({ entry, categoryNames, onSave }: PortfolioStoryDetailsCardProps) {
  const [values, setValues] = useState(() => toValues(entry));

  useEffect(() => {
    setValues(toValues(entry));
  }, [entry]);

  const set = (name: string, next: string) => setValues((current) => ({ ...current, [name]: next }));

  return (
    <SurfaceCard sx={{ p: 2, mb: 2.5 }}>
      <Stack spacing={0.5} sx={{ mb: 2 }}>
        <Typography sx={{ fontWeight: 800 }}>Website story details</Typography>
        <Typography variant="body2" color="text.secondary">
          These fields appear on the public story page under the Details tab.
        </Typography>
      </Stack>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            type="date"
            label="Event date"
            value={values.event_date}
            fullWidth
            required
            slotProps={{ inputLabel: { shrink: true } }}
            onChange={(event) => set("event_date", event.target.value)}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            label="Location"
            value={values.location}
            fullWidth
            required
            onChange={(event) => set("location", event.target.value)}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            select
            label="Event type"
            value={values.category}
            fullWidth
            required
            onChange={(event) => set("category", event.target.value)}
          >
            {categoryNames.map((name) => (
              <MenuItem key={name} value={name}>
                {name}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Photography team"
            value={values.photography_team}
            fullWidth
            helperText="Comma-separated names"
            onChange={(event) => set("photography_team", event.target.value)}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Cinematography team"
            value={values.cinematography_team}
            fullWidth
            onChange={(event) => set("cinematography_team", event.target.value)}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            select
            label="Drone coverage"
            value={values.drone}
            fullWidth
            required
            onChange={(event) => set("drone", event.target.value)}
          >
            {PORTFOLIO_DRONE_OPTIONS.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            select
            label="Album type"
            value={values.album_type}
            fullWidth
            required
            onChange={(event) => set("album_type", event.target.value)}
          >
            {PORTFOLIO_ALBUM_TYPES.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
            {!PORTFOLIO_ALBUM_TYPES.includes(values.album_type) && values.album_type ? (
              <MenuItem value={values.album_type}>{values.album_type}</MenuItem>
            ) : null}
          </TextField>
        </Grid>
      </Grid>
      <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
        <Button
          variant="contained"
          onClick={() => onSave(values)}
        >
          Save story details
        </Button>
      </Box>
    </SurfaceCard>
  );
}