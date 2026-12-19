"use client";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { entryChosenCover, sectionDisplayCover } from "@/lib/portfolioMedia";
import { entryBelongsToStoryCategory, resolvePublicStoryCategory } from "@/lib/storyCategory";
import { photoCount } from "@/data/portfolio";
import { formatDate } from "@/lib/format";
import { SectionHeading } from "@/components/website/portfolio/PhotoLightbox";
import { WatermarkedCover } from "@/components/website/WatermarkedMedia";
import { WebsiteChrome, ink, serif } from "@/components/website/portfolio/WebsiteChrome";

export default function StoryHomePage() {
  const params = useParams<{ categorySlug: string; entrySlug: string }>();
  const { categories: globalCategories, findPortfolioCategory } = useCategories();
  const { categories: portfolioCategories, entries } = usePortfolio();
  const category = useMemo(
    () =>
      resolvePublicStoryCategory(
        params.categorySlug,
        globalCategories,
        portfolioCategories,
        findPortfolioCategory,
      ),
    [findPortfolioCategory, globalCategories, params.categorySlug, portfolioCategories],
  );
  const entry = useMemo(
    () =>
      entries.find(
        (item) => item.slug === params.entrySlug && item.status === "Published",
      ),
    [entries, params.entrySlug],
  );
  const heroCover = entry ? entryChosenCover(entry) : "";
  const [tab, setTab] = useState(0);

  if (!category || !entry || !entryBelongsToStoryCategory(entry, category)) {
    return (
      <WebsiteChrome>
        <Box sx={{ maxWidth: 720, mx: "auto", px: 2, py: 10, textAlign: "center" }}>
          <Typography sx={{ fontFamily: serif, fontSize: 36, mb: 1 }}>Story not found</Typography>
          <Button component={Link} href="/stories" variant="contained" sx={{ bgcolor: ink, "&:hover": { bgcolor: "#000" } }}>
            Back to portfolio
          </Button>
        </Box>
      </WebsiteChrome>
    );
  }

  const sections = entry.sections.slice().sort((a, b) => a.display_order - b.display_order);

  return (
    <WebsiteChrome>
      <Box
        sx={{
          position: "relative",
          minHeight: { xs: 320, md: 420 },
          color: "#fff",
          display: "flex",
          alignItems: "flex-end",
        }}
      >
        <WatermarkedCover src={heroCover} sx={{ position: "absolute", inset: 0 }} />
        <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 20%, rgba(0,0,0,0.78))" }} />
        <Box sx={{ position: "relative", maxWidth: 1200, mx: "auto", width: "100%", px: { xs: 2, md: 3 }, pb: 4 }}>
          <Button component={Link} href={`/stories/${category.slug}`} startIcon={<ArrowBackRoundedIcon />} sx={{ color: "#fff", mb: 2 }}>
            {category.name}
          </Button>
          <Typography sx={{ fontFamily: serif, fontSize: { xs: 36, md: 56 }, fontWeight: 600, lineHeight: 1.05 }}>
            {entry.title}
          </Typography>
          <Typography sx={{ opacity: 0.86, mt: 1 }}>
            {formatDate(entry.event_date)} · {entry.location}
          </Typography>
          {entry.photography_team || entry.cinematography_team ? (
            <Typography sx={{ opacity: 0.78, mt: 0.75, fontSize: 14 }}>
              {[entry.photography_team && `Photo: ${entry.photography_team}`, entry.cinematography_team && `Film: ${entry.cinematography_team}`]
                .filter(Boolean)
                .join(" · ")}
            </Typography>
          ) : null}
        </Box>
      </Box>

      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 }, py: { xs: 3, md: 4 } }}>
        <Tabs
          value={tab}
          onChange={(_, next) => setTab(next)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            mb: 3,
            borderBottom: "1px solid rgba(20,20,20,0.08)",
            "& .MuiTab-root": { textTransform: "none", fontWeight: 700, color: ink },
            "& .MuiTabs-indicator": { bgcolor: ink },
          }}
        >
          <Tab label="Overview" />
          <Tab label="Albums" />
          <Tab label="Details" />
        </Tabs>

        {tab === 0 || tab === 1 ? (
          <>
            {tab === 0 ? (
              <SectionHeading title="Albums & sections" copy={entry.description} />
            ) : null}
            <Grid container spacing={2}>
              {sections.map((section) => (
                <Grid key={section.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <Box
                    component={Link}
                    href={`/stories/${category.slug}/${entry.slug}/${section.slug}`}
                    sx={{
                      display: "block",
                      textDecoration: "none",
                      color: ink,
                      "&:hover .hom-alb": { transform: "scale(1.04)" },
                    }}
                  >
                    <Box sx={{ overflow: "hidden", borderRadius: 1, height: 220, mb: 1.25 }}>
                      <WatermarkedCover
                        className="hom-alb"
                        src={sectionDisplayCover(section)}
                        sx={{ width: "100%", height: "100%", transition: "transform 420ms ease" }}
                      />
                    </Box>
                    <Typography sx={{ fontFamily: serif, fontSize: 22, fontWeight: 600 }}>{section.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {section.photos.length} Photos
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </>
        ) : null}

        {tab === 2 ? (
          <Box sx={{ maxWidth: 720, mx: "auto" }}>
            <SectionHeading title="Story details" />
            <Stack spacing={1.5} sx={{ mb: 3 }}>
              {[
                ["Date", formatDate(entry.event_date)],
                ["Location", entry.location],
                ["Event Type", entry.category],
                ["Photography Team", entry.photography_team || "—"],
                ["Cinematography Team", entry.cinematography_team || "—"],
                ["Drone", entry.drone ? "Yes" : "No"],
                ["Album Type", entry.album_type],
                ["Total Photos", String(photoCount(entry))],
                ["Sections", String(entry.sections.length)],
              ].map(([label, value]) => (
                <Stack
                  key={label}
                  direction="row"
                  sx={{
                    justifyContent: "space-between",
                    gap: 2,
                    py: 1.25,
                    borderBottom: "1px solid rgba(20,20,20,0.08)",
                  }}
                >
                  <Typography color="text.secondary">{label}</Typography>
                  <Typography sx={{ fontWeight: 700, textAlign: "right" }}>{value}</Typography>
                </Stack>
              ))}
            </Stack>
            <Button
              component={Link}
              href="/#contact"
              variant="contained"
              fullWidth
              sx={{ bgcolor: ink, py: 1.4, "&:hover": { bgcolor: "#000" } }}
            >
              Enquire for Package
            </Button>
          </Box>
        ) : null}
      </Box>
    </WebsiteChrome>
  );
}
