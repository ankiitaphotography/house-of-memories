"use client";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { entryBelongsToStoryCategory, resolvePublicStoryCategory } from "@/lib/storyCategory";
import { PhotoLightbox, SectionHeading } from "@/components/website/portfolio/PhotoLightbox";
import { WatermarkedCover } from "@/components/website/WatermarkedMedia";
import { WebsiteChrome, ink, serif } from "@/components/website/portfolio/WebsiteChrome";

export default function StorySectionPage() {
  const params = useParams<{ categorySlug: string; entrySlug: string; sectionSlug: string }>();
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
    () => entries.find((item) => item.slug === params.entrySlug && item.status === "Published"),
    [entries, params.entrySlug],
  );
  const section = useMemo(
    () => entry?.sections.find((item) => item.slug === params.sectionSlug),
    [entry, params.sectionSlug],
  );
  const [sort, setSort] = useState("newest");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const photos = useMemo(() => {
    const list = section?.photos.slice() ?? [];
    if (sort === "oldest") return list;
    if (sort === "az") return list.sort((a, b) => a.filename.localeCompare(b.filename));
    if (sort === "za") return list.sort((a, b) => b.filename.localeCompare(a.filename));
    return list.reverse();
  }, [section, sort]);

  if (!category || !entry || !section || !entryBelongsToStoryCategory(entry, category)) {
    return (
      <WebsiteChrome>
        <Box sx={{ maxWidth: 720, mx: "auto", px: 2, py: 10, textAlign: "center" }}>
          <Typography sx={{ fontFamily: serif, fontSize: 36, mb: 1 }}>Album not found</Typography>
          <Button component={Link} href="/stories" variant="contained" sx={{ bgcolor: ink, "&:hover": { bgcolor: "#000" } }}>
            Back to portfolio
          </Button>
        </Box>
      </WebsiteChrome>
    );
  }

  return (
    <WebsiteChrome>
      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 }, py: { xs: 4, md: 5 } }}>
        <Button
          component={Link}
          href={`/stories/${category.slug}/${entry.slug}`}
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ color: ink, mb: 2 }}
        >
          {entry.title}
        </Button>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{ alignItems: { sm: "flex-end" }, justifyContent: "space-between", mb: 1 }}
        >
          <SectionHeading title={section.name} copy={section.description} />
          <TextField
            select
            size="small"
            label="Sort by"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            sx={{ minWidth: 160, mb: { sm: 4 } }}
          >
            <MenuItem value="newest">Newest</MenuItem>
            <MenuItem value="oldest">Oldest</MenuItem>
            <MenuItem value="az">A–Z</MenuItem>
            <MenuItem value="za">Z–A</MenuItem>
          </TextField>
        </Stack>

        <Grid container spacing={1.25}>
          {photos.map((photo, index) => (
            <Grid key={photo.id} size={{ xs: 6, sm: 4, md: 3 }}>
              <WatermarkedCover
                src={photo.url}
                onClick={() => setLightboxIndex(index)}
                sx={{
                  height: { xs: 140, sm: 180, md: 210 },
                  borderRadius: 1,
                  overflow: "hidden",
                  cursor: "pointer",
                  bgcolor: "#D9D1C4",
                  transition: "transform 280ms ease",
                  "&:hover": { transform: "scale(1.015)" },
                }}
              />
            </Grid>
          ))}
        </Grid>

        {!photos.length ? (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <Typography sx={{ fontFamily: serif, fontSize: 28 }}>No photos in this album yet</Typography>
          </Box>
        ) : null}
      </Box>

      <PhotoLightbox
        photos={photos}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChange={setLightboxIndex}
      />
    </WebsiteChrome>
  );
}
