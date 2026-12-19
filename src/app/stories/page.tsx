"use client";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useMemo } from "react";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { categoryMatches } from "@/lib/categoryMatch";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { SectionHeading } from "@/components/website/portfolio/PhotoLightbox";
import { SiteCover } from "@/components/website/SiteMedia";
import { WebsiteChrome, serif } from "@/components/website/portfolio/WebsiteChrome";

export default function StoriesHomePage() {
  const { categories: globalCategories, findPortfolioCategory } = useCategories();
  const { entries } = usePortfolio();
  const published = useMemo(() => entries.filter((entry) => entry.status === "Published"), [entries]);

  const visibleCategories = useMemo(() => {
    const active = globalCategories
      .filter((category) => category.active)
      .sort((a, b) => a.display_order - b.display_order);
    const unique: typeof active = [];
    for (const category of active) {
      if (unique.some((row) => categoryMatches(row, category))) continue;
      unique.push(category);
    }
    return unique;
  }, [globalCategories]);

  return (
    <WebsiteChrome>
      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 }, py: { xs: 5, md: 7 } }}>
        <SectionHeading
          eyebrow="Our Portfolio"
          title="Stories That Stay Forever"
          copy="Browse by category — every collection is a real client story from House of Memories."
        />

        <Grid container spacing={2}>
          {visibleCategories.map((category) => {
            const portfolioCategory = findPortfolioCategory(category);
            const count = portfolioCategory
              ? published.filter((entry) => entry.category_id === portfolioCategory.id).length
              : 0;
            return (
              <Grid key={category.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <Box
                  component={Link}
                  href={`/stories/${category.slug}`}
                  sx={{
                    position: "relative",
                    display: "block",
                    height: { xs: 240, md: 280 },
                    overflow: "hidden",
                    borderRadius: 1,
                    color: "#fff",
                    textDecoration: "none",
                    "&:hover .hom-cover": { transform: "scale(1.04)" },
                    "&:hover .hom-cta": { letterSpacing: "0.14em" },
                  }}
                >
                  <SiteCover
                    className="hom-cover"
                    src={category.cover}
                    sx={{ position: "absolute", inset: 0, transition: "transform 420ms ease" }}
                  />
                  <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 35%, rgba(0,0,0,0.78))" }} />
                  <Box sx={{ position: "absolute", inset: "auto 0 0", p: 2.25 }}>
                    <Typography sx={{ fontFamily: serif, fontSize: 28, fontWeight: 600, lineHeight: 1.1 }}>
                      {category.name}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.85, mb: 1 }}>
                      {count} {count === 1 ? "story" : "stories"}
                    </Typography>
                    <Typography className="hom-cta" sx={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", transition: "letter-spacing 240ms ease" }}>
                      View Collection →
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </Box>
    </WebsiteChrome>
  );
}