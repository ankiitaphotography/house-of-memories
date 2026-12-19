"use client";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { ReorderGrid } from "@/components/common/ReorderGrid";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import type { WebsiteHomeReview } from "@/types";

const RATING_OPTIONS = ["5", "4", "3", "2", "1"];

interface HomeReviewsEditorProps {
  value: WebsiteHomeReview[];
  eventTypes: string[];
  onChange: (reviews: WebsiteHomeReview[]) => void;
}

function nextReviewId(reviews: WebsiteHomeReview[]) {
  return Math.max(0, ...reviews.map((row) => row.id)) + 1;
}

export function HomeReviewsEditor({ value, eventTypes, onChange }: HomeReviewsEditorProps) {
  const updateReview = (index: number, patch: Partial<WebsiteHomeReview>) => {
    onChange(value.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const addReview = () => {
    onChange([
      ...value,
      {
        id: nextReviewId(value),
        name: "",
        event: eventTypes[0] ?? "Wedding",
        quote: "",
        rating: 5,
        active: true,
      },
    ]);
  };

  const removeReview = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <Box>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 1.5, alignItems: { sm: "center" } }}>
        <Typography sx={{ fontWeight: 800, flex: 1 }}>Client testimonials</Typography>
        <Button size="small" variant="outlined" startIcon={<AddRoundedIcon />} onClick={addReview}>
          Add testimonial
        </Button>
      </Stack>
      <ReorderGrid
        items={value}
        hint='Shown under “What our clients say” on the home page. Drag ⋮⋮ to reorder. Click Save home media when finished.'
        getKey={(item) => `review-${item.id}`}
        onReorder={onChange}
        renderItem={(item, index) => (
          <SurfaceCard sx={{ p: 1.5, height: "100%" }}>
            <Stack spacing={1.25}>
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
                  Testimonial #{index + 1}
                </Typography>
                <IconButton
                  size="small"
                  aria-label="Remove testimonial"
                  onClick={() => removeReview(index)}
                  sx={{ mt: -0.5 }}
                >
                  <DeleteOutlineRoundedIcon fontSize="small" />
                </IconButton>
              </Stack>
              <TextField
                label="Client name"
                size="small"
                fullWidth
                required
                value={item.name}
                onChange={(event) => updateReview(index, { name: event.target.value })}
              />
              <TextField
                select
                label="Event type"
                size="small"
                fullWidth
                value={item.event}
                onChange={(event) => updateReview(index, { event: event.target.value })}
              >
                {eventTypes.map((name) => (
                  <MenuItem key={name} value={name}>
                    {name}
                  </MenuItem>
                ))}
                {item.event && !eventTypes.includes(item.event) ? (
                  <MenuItem value={item.event}>{item.event}</MenuItem>
                ) : null}
              </TextField>
              <TextField
                label="Quote"
                size="small"
                fullWidth
                required
                multiline
                minRows={3}
                value={item.quote}
                onChange={(event) => updateReview(index, { quote: event.target.value })}
              />
              <TextField
                select
                label="Star rating"
                size="small"
                fullWidth
                value={String(item.rating)}
                onChange={(event) => updateReview(index, { rating: Number(event.target.value) })}
              >
                {RATING_OPTIONS.map((stars) => (
                  <MenuItem key={stars} value={stars}>
                    {stars} stars
                  </MenuItem>
                ))}
              </TextField>
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={item.active !== false}
                    onChange={(_, checked) => updateReview(index, { active: checked })}
                    aria-label="Show on website"
                  />
                }
                label="Show on website"
              />
            </Stack>
          </SurfaceCard>
        )}
      />
      {!value.length ? (
        <SurfaceCard sx={{ p: 3, mt: 1.5, textAlign: "center" }}>
          <Typography color="text.secondary" sx={{ mb: 1.5 }}>
            No testimonials yet. Add client feedback for the home page.
          </Typography>
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={addReview}>
            Add testimonial
          </Button>
        </SurfaceCard>
      ) : null}
    </Box>
  );
}