"use client";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useMemo } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { SectionHeading } from "@/components/website/portfolio/PhotoLightbox";
import { WebsiteChrome, serif } from "@/components/website/portfolio/WebsiteChrome";

export default function StoriesHomePage() {
  const { categories, entries } = usePortfolio();
  const published = useMemo(() => entries.filter((entry) => entry.status === "Published"), [entries]);

  return (
    <WebsiteChrome>
      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 }, py: { xs: 5, md: 7 } }}>
        <SectionHeading
          eyebrow="Our Portfolio"
          title="Stories That Stay Forever"
          copy="Browse by category — every collection is a real client story from House of Memories."
        />

        <Grid container spacing={2}>
          {categories.map((category) => {
            const count = published.filter((entry) => entry.category_id === category.id).length;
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
                  <Box
                    className="hom-cover"
                    sx={{
                      position: "absolute",
                      inset: 0,
                      backgroundImage: `url(${category.cover})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      transition: "transform 420ms ease",
                    }}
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
