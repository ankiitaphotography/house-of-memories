"use client";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { entryBelongsToStoryCategory, resolvePublicStoryCategory } from "@/lib/storyCategory";
import { entryChosenCover } from "@/lib/portfolioMedia";
import { formatDate } from "@/lib/format";
import { SectionHeading } from "@/components/website/portfolio/PhotoLightbox";
import { WatermarkedCover } from "@/components/website/WatermarkedMedia";
import { WebsiteChrome, ink, serif } from "@/components/website/portfolio/WebsiteChrome";

export default function CategoryStoriesPage() {
  const params = useParams<{ categorySlug: string }>();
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
  const stories = useMemo(
    () =>
      category
        ? entries.filter(
            (entry) => entry.status === "Published" && entryBelongsToStoryCategory(entry, category),
          )
        : [],
    [category, entries],
  );

  if (!category) {
    return (
      <WebsiteChrome>
        <Box sx={{ maxWidth: 720, mx: "auto", px: 2, py: 10, textAlign: "center" }}>
          <Typography sx={{ fontFamily: serif, fontSize: 36, mb: 1 }}>No Results Found</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            That category is not in the portfolio yet.
          </Typography>
          <Button component={Link} href="/stories" variant="contained" sx={{ bgcolor: ink, "&:hover": { bgcolor: "#000" } }}>
            Back to portfolio
          </Button>
        </Box>
      </WebsiteChrome>
    );
  }

  return (
    <WebsiteChrome>
      <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, md: 3 }, py: { xs: 4, md: 6 } }}>
        <Button component={Link} href="/stories" startIcon={<ArrowBackRoundedIcon />} sx={{ color: ink, mb: 2 }}>
          All categories
        </Button>
        <SectionHeading eyebrow="Category" title={category.name} copy={category.description} />

        {!stories.length ? (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <Typography sx={{ fontFamily: serif, fontSize: 28, mb: 1 }}>No stories yet</Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Published entries for this category will appear here.
            </Typography>
            <Button component={Link} href="/stories" variant="outlined" sx={{ borderColor: ink, color: ink }}>
              Clear filters
            </Button>
          </Box>
        ) : (
          <Stack spacing={2.5}>
            {stories.map((story) => (
              <Box
                key={story.id}
                component={Link}
                href={`/stories/${category.slug}/${story.slug}`}
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1.2fr 1fr" },
                  gap: { xs: 1.5, md: 3 },
                  alignItems: "center",
                  textDecoration: "none",
                  color: ink,
                  "&:hover .hom-story-img": { transform: "scale(1.03)" },
                }}
              >
                <Box sx={{ overflow: "hidden", borderRadius: 1, height: { xs: 220, md: 260 } }}>
                  <WatermarkedCover
                    className="hom-story-img"
                    src={entryChosenCover(story)}
                    sx={{ width: "100%", height: "100%", transition: "transform 420ms ease" }}
                  />
                </Box>
                <Box>
                  <Typography sx={{ fontFamily: serif, fontSize: { xs: 28, md: 36 }, fontWeight: 600, lineHeight: 1.1, mb: 1 }}>
                    {story.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ mb: 1.5 }}>
                    {formatDate(story.event_date)} — {story.location}
                  </Typography>
                  <Typography sx={{ mb: 2, maxWidth: 420 }}>{story.description}</Typography>
                  <Typography sx={{ fontSize: 13, letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 700 }}>
                    View story →
                  </Typography>
                </Box>
              </Box>
            ))}
          </Stack>
        )}
      </Box>
    </WebsiteChrome>
  );
}
