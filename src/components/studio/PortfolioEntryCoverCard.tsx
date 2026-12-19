"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { CoverPreview } from "@/components/common/CoverPreview";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { displayCoverUrl } from "@/lib/coverUrl";
import type { PortfolioEntry } from "@/types";

interface PortfolioEntryCoverCardProps {
  entry: PortfolioEntry;
  onChange: (cover: string) => void;
}

function galleryPhotos(entry: PortfolioEntry) {
  const seen = new Set<string>();
  const items: { url: string; label: string }[] = [];
  for (const section of entry.sections) {
    for (const photo of section.photos) {
      const url = photo.url?.trim();
      if (!url || seen.has(url)) continue;
      seen.add(url);
      items.push({ url, label: `${section.name} · ${photo.filename}` });
    }
  }
  return items;
}

export function PortfolioEntryCoverCard({ entry, onChange }: PortfolioEntryCoverCardProps) {
  const cover = displayCoverUrl(entry.cover);
  const fromGallery = galleryPhotos(entry);

  return (
    <SurfaceCard sx={{ p: 2, mb: 2.5 }}>
      <Stack spacing={0.5} sx={{ mb: 2 }}>
        <Typography sx={{ fontWeight: 800 }}>Story banner (website hero)</Typography>
        <Typography variant="body2" color="text.secondary">
          Only this image is used on the public story page header. Upload a cover or pick one from your albums — gallery
          uploads are not shown on the banner unless you choose them here.
        </Typography>
      </Stack>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Box sx={{ height: 180, borderRadius: 2, overflow: "hidden" }}>
            <CoverPreview src={cover} sx={{ width: "100%", height: "100%" }} />
          </Box>
          {cover ? (
            <Button size="small" sx={{ mt: 1 }} onClick={() => onChange("")}>
              Remove banner image
            </Button>
          ) : null}
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <ImageUploadField
            label="Upload banner image"
            value={cover}
            onChange={onChange}
            helperText="Shown on the live story page above the title."
          />
        </Grid>
        {fromGallery.length ? (
          <Grid size={{ xs: 12 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>
              Or choose from uploaded album photos
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {fromGallery.map((item) => (
                <Button
                  key={item.url}
                  variant={cover === item.url ? "contained" : "outlined"}
                  size="small"
                  onClick={() => onChange(item.url)}
                  sx={{
                    p: 0,
                    minWidth: 0,
                    borderRadius: 1.5,
                    overflow: "hidden",
                    width: 88,
                    height: 66,
                  }}
                >
                  <Box
                    component="img"
                    src={item.url}
                    alt={item.label}
                    sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </Button>
              ))}
            </Box>
          </Grid>
        ) : (
          <Grid size={{ xs: 12 }}>
            <Typography variant="body2" color="text.secondary">
              Upload photos to an album first if you want to pick a banner from the gallery.
            </Typography>
          </Grid>
        )}
      </Grid>
    </SurfaceCard>
  );
}
