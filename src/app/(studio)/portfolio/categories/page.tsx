"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useMemo } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { PageHeader } from "@/components/common/PageHeader";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

export default function PortfolioCategoriesPage() {
  const { notify } = useFeedback();
  const { categories: globalCategories, refresh, findPortfolioCategory } = useCategories();
  const { entries } = usePortfolio();

  const cards = useMemo(() => {
    return globalCategories
      .slice()
      .sort((a, b) => a.display_order - b.display_order)
      .map((category) => {
        const portfolioCategory = findPortfolioCategory(category);
        const entryCount = portfolioCategory
          ? entries.filter((entry) => entry.category_id === portfolioCategory.id).length
          : 0;
        return {
          id: category.id,
          name: category.name,
          description: category.description,
          cover: category.cover,
          display_order: category.display_order,
          slug: portfolioCategory?.slug ?? category.slug,
          entryCount,
        };
      });
  }, [entries, findPortfolioCategory, globalCategories]);

  return (
    <AnimatedPage>
      <PageHeader
        title="Portfolio Categories"
        subtitle="These categories come from the global Categories list. Add or delete them there."
        onRefresh={async () => {
          await refresh();
          notify("Categories refreshed.");
        }}
        action={
          <Stack direction="row" spacing={1}>
            <Button component={Link} href="/portfolio" variant="outlined">
              All entries
            </Button>
            <Button component={Link} href="/categories" variant="contained">
              Manage categories
            </Button>
          </Stack>
        }
      />

      <Grid container spacing={2}>
        {cards.map((category) => (
          <Grid key={category.id} size={{ xs: 12, sm: 6, lg: 4 }}>
            <SurfaceCard sx={{ p: 1.4, height: "100%" }}>
              <Box
                sx={{
                  height: 140,
                  borderRadius: 2.5,
                  mb: 1.5,
                  bgcolor: "#E5E7EB",
                  backgroundImage: `url(${category.cover})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />
              <Box sx={{ px: 0.4 }}>
                <Typography sx={{ fontWeight: 800 }}>{category.name}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                  {category.description}
                </Typography>
                <Stack direction="row" spacing={0.75} sx={{ mt: 1.1 }}>
                  <Chip size="small" label={`${category.entryCount} entries`} />
                  <Chip size="small" label={`Order ${category.display_order}`} />
                </Stack>
              </Box>
            </SurfaceCard>
          </Grid>
        ))}
      </Grid>
    </AnimatedPage>
  );
}
