"use client";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { FormDialog } from "@/components/common/FormDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { RowActions } from "@/components/common/RowActions";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { portfolioCategoryFields } from "@/data/forms";
import type { PortfolioCategory } from "@/types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function PortfolioCategoriesPage() {
  const { notify } = useFeedback();
  const { categories, entries, addCategory, updateCategory, deleteCategory } = usePortfolio();
  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState<PortfolioCategory | null>(null);

  const entryCounts = useMemo(() => {
    const map = new Map<number, number>();
    for (const entry of entries) {
      map.set(entry.category_id, (map.get(entry.category_id) ?? 0) + 1);
    }
    return map;
  }, [entries]);

  return (
    <AnimatedPage>
      <PageHeader
        title="Portfolio Categories"
        subtitle="Categories drive both studio organisation and the public portfolio browse flow."
        action={
          <Stack direction="row" spacing={1}>
            <Button component={Link} href="/portfolio" variant="outlined">
              All entries
            </Button>
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => {
                setSelected(null);
                setFormOpen(true);
              }}
            >
              Add category
            </Button>
          </Stack>
        }
      />

      <Grid container spacing={2}>
        {categories.map((category) => (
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
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1, px: 0.4 }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 800 }}>{category.name}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                    {category.description}
                  </Typography>
                  <Stack direction="row" spacing={0.75} sx={{ mt: 1.1 }}>
                    <Chip size="small" label={`${entryCounts.get(category.id) ?? 0} entries`} />
                    <Chip size="small" label={`Order ${category.display_order}`} />
                  </Stack>
                </Box>
                <RowActions
                  onEdit={() => {
                    setSelected(category);
                    setFormOpen(true);
                  }}
                  deleteLabel={category.name}
                  onDelete={() => {
                    if ((entryCounts.get(category.id) ?? 0) > 0) {
                      notify("Move or delete entries in this category first.");
                      return;
                    }
                    deleteCategory(category.id);
                    notify("Category deleted.");
                  }}
                />
              </Stack>
            </SurfaceCard>
          </Grid>
        ))}
      </Grid>

      <FormDialog
        open={formOpen}
        title={selected ? "Edit category" : "Add category"}
        fields={portfolioCategoryFields}
        initialValues={selected ?? { display_order: categories.length + 1 }}
        submitLabel={selected ? "Update category" : "Add category"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          const patch = {
            name: values.name,
            slug: slugify(values.name),
            description: values.description,
            display_order: Number(values.display_order) || 1,
          };
          if (selected) {
            updateCategory(selected.id, patch);
            notify("Category updated.");
          } else {
            addCategory((id) => ({
              id,
              cover: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
              ...patch,
            }));
            notify("Category added.");
          }
          setFormOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
