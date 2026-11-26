"use client";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import PhotoLibraryRoundedIcon from "@mui/icons-material/PhotoLibraryRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { PageHeader } from "@/components/common/PageHeader";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { formatDate } from "@/lib/format";

export default function PortfolioEntryDetailPage() {
  const params = useParams<{ entryId: string }>();
  const entryId = Number(params.entryId);
  const { entries } = usePortfolio();
  const entry = entries.find((item) => item.id === entryId);

  if (!entry) {
    return (
      <AnimatedPage>
        <SurfaceCard sx={{ p: 4, textAlign: "center" }}>
          <Typography sx={{ fontWeight: 800, mb: 1 }}>Entry not found</Typography>
          <Button component={Link} href="/portfolio" variant="contained">
            Back to portfolio
          </Button>
        </SurfaceCard>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      <Button component={Link} href="/portfolio" startIcon={<ArrowBackRoundedIcon />} sx={{ mb: 1.5 }}>
        All entries
      </Button>

      <PageHeader
        title={entry.title}
        subtitle={`${entry.category} · ${formatDate(entry.event_date)} · ${entry.location}`}
        action={
          <Chip
            label={entry.status}
            color={entry.status === "Published" ? "success" : "default"}
            sx={{ fontWeight: 700 }}
          />
        }
      />

      <SurfaceCard sx={{ p: 2, mb: 2.5 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <Box
            sx={{
              width: { xs: "100%", md: 220 },
              height: 140,
              borderRadius: 2,
              flexShrink: 0,
              bgcolor: "#E5E7EB",
              backgroundImage: `url(${entry.cover})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          <Box sx={{ minWidth: 0 }}>
            <Typography color="text.secondary" sx={{ mb: 1.25 }}>
              {entry.description}
            </Typography>
            <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap" }}>
              <Chip size="small" label={entry.category} />
              {entry.featured ? <Chip size="small" color="warning" label="Featured" /> : null}
              <Chip size="small" label={entry.album_type} />
              <Chip size="small" label={entry.drone ? "Drone included" : "No drone"} />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25 }}>
              Photography: {entry.photography_team || "—"} · Cinematography: {entry.cinematography_team || "—"}
            </Typography>
          </Box>
        </Stack>
      </SurfaceCard>

      <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Albums / Sections</Typography>
      <Grid container spacing={2}>
        {entry.sections
          .slice()
          .sort((a, b) => a.display_order - b.display_order)
          .map((section) => (
            <Grid key={section.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <SurfaceCard sx={{ p: 1.25, height: "100%" }}>
                <Box
                  component={Link}
                  href={`/portfolio/${entry.id}/photos/${section.id}`}
                  sx={{
                    display: "block",
                    height: 150,
                    borderRadius: 2,
                    mb: 1.25,
                    overflow: "hidden",
                    bgcolor: "#E5E7EB",
                    backgroundImage: `url(${section.cover})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                />
                <Stack spacing={0.75} sx={{ px: 0.4, pb: 0.4 }}>
                  <Typography sx={{ fontWeight: 800 }}>{section.name}</Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {section.description}
                  </Typography>
                  <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap" }}>
                    <Chip size="small" label={section.section_type} />
                    <Chip
                      size="small"
                      icon={<PhotoLibraryRoundedIcon />}
                      label={`${section.photos.length} photos`}
                    />
                  </Stack>
                  <Button
                    component={Link}
                    href={`/portfolio/${entry.id}/photos/${section.id}`}
                    size="small"
                    variant="contained"
                    sx={{ alignSelf: "flex-start", mt: 0.5 }}
                  >
                    Upload / manage photos
                  </Button>
                </Stack>
              </SurfaceCard>
            </Grid>
          ))}
      </Grid>

      {!entry.sections.length ? (
        <SurfaceCard sx={{ p: 4, mt: 1, textAlign: "center" }}>
          <Typography sx={{ fontWeight: 700 }}>No sections yet</Typography>
          <Typography color="text.secondary">Add section data from the dummy seed or create a new entry story.</Typography>
        </SurfaceCard>
      ) : null}
    </AnimatedPage>
  );
}
