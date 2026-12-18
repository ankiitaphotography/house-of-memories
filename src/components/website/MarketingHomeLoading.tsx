"use client";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { WebsiteHeader } from "@/components/website/WebsiteHeader";

const cream = "#F6F1E8";
const ink = "#141414";
const serif = "var(--font-serif), Georgia, serif";

function BlockSkeleton({ height, sx }: { height: number | object; sx?: object }) {
  return (
    <Skeleton
      variant="rounded"
      animation="wave"
      sx={{
        bgcolor: "rgba(20,20,20,0.07)",
        borderRadius: 1,
        height,
        ...sx,
      }}
    />
  );
}

export function MarketingHomeLoading() {
  return (
    <Box sx={{ bgcolor: cream, color: ink, minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <WebsiteHeader />

      <Box sx={{ flex: 1, px: { xs: 2, md: 3 }, py: { xs: 3, md: 4 } }}>
        <Stack spacing={1} sx={{ alignItems: "center", mb: 4 }}>
          <Typography
            sx={{
              fontFamily: serif,
              fontSize: 14,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "text.secondary",
            }}
          >
            Syncing your studio content…
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center">
            Loading the latest banners and images from House of Memories.
          </Typography>
        </Stack>

        <Grid container spacing={3} sx={{ alignItems: "stretch" }}>
          <Grid size={{ xs: 12, md: 7 }}>
            <BlockSkeleton height={{ xs: 280, md: 420 }} />
            <Stack spacing={1.25} sx={{ mt: 2.5, maxWidth: 520 }}>
              <Skeleton width="45%" height={28} animation="wave" sx={{ bgcolor: "rgba(20,20,20,0.07)" }} />
              <Skeleton width="92%" height={48} animation="wave" sx={{ bgcolor: "rgba(20,20,20,0.07)" }} />
              <Skeleton width="78%" height={20} animation="wave" sx={{ bgcolor: "rgba(20,20,20,0.07)" }} />
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <BlockSkeleton height={{ xs: 220, md: 320 }} />
          </Grid>
        </Grid>

        <Grid container spacing={2} sx={{ mt: 5 }}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
              <BlockSkeleton height={{ xs: 220, md: 240 }} />
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}