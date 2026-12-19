"use client";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import PhotoLibraryRoundedIcon from "@mui/icons-material/PhotoLibraryRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { motion } from "framer-motion";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { CoverPreview } from "@/components/common/CoverPreview";
import { FormDialog } from "@/components/common/FormDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { RowActions } from "@/components/common/RowActions";
import { SearchField } from "@/components/common/SearchField";
import { StatusDialog } from "@/components/common/StatusDialog";
import { StatusTabs } from "@/components/common/StatusTabs";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import {
  FEATURED_STATUSES,
  getPortfolioFields,
  getPortfolioStoryDetailFields,
  portfolioEntryFormInitialValues,
  portfolioEntryFromFormValues,
  portfolioStoryDetailsFromFormValues,
} from "@/data/forms";
import { photoCount } from "@/data/portfolio";
import { formatDate } from "@/lib/format";
import type { PortfolioEntry } from "@/types";

const MotionCard = motion.create(SurfaceCard);

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function PortfolioPage() {
  const { notify } = useFeedback();
  const { names: categoryNames, findPortfolioCategory } = useCategories();
  const { categories, entries, refresh, addEntry, updateEntry, deleteEntry } = usePortfolio();
  const portfolioFields = useMemo(() => getPortfolioFields(categoryNames), [categoryNames]);
  const storyDetailFields = useMemo(() => getPortfolioStoryDetailFields(categoryNames), [categoryNames]);
  const [query, setQuery] = useState("");
  const [statusTab, setStatusTab] = useState("All");
  const [formOpen, setFormOpen] = useState(false);
  const [detailsFormOpen, setDetailsFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState<PortfolioEntry | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: entries.length, Featured: 0, Regular: 0, Published: 0, Draft: 0 };
    for (const row of entries) {
      map[row.featured ? "Featured" : "Regular"] += 1;
      map[row.status] += 1;
    }
    return map;
  }, [entries]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((row) => {
      const matchesQuery =
        !q ||
        `${row.title} ${row.category} ${row.location}`.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (statusTab === "All") return true;
      if (statusTab === "Featured") return row.featured;
      if (statusTab === "Regular") return !row.featured;
      return row.status === statusTab;
    });
  }, [entries, query, statusTab]);

  return (
    <AnimatedPage>
      <PageHeader
        title="Portfolio Entries"
        subtitle="Manage client stories, categories, and photo galleries for the public website."
        onRefresh={async () => {
          await refresh();
          notify("Portfolio refreshed.");
        }}
        action={
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => {
              setSelected(null);
              setFormOpen(true);
            }}
          >
            Add entry
          </Button>
        }
      />

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2, alignItems: { sm: "center" } }}>
        <SearchField value={query} onChange={setQuery} placeholder="Search entries, category, location…" />
        <Button component={Link} href="/portfolio/categories" variant="outlined" sx={{ flexShrink: 0 }}>
          Manage categories
        </Button>
      </Stack>

      <StatusTabs
        value={statusTab}
        options={["Featured", "Regular", "Published", "Draft"]}
        counts={counts}
        onChange={setStatusTab}
      />

      <Grid container spacing={2.2}>
        {visible.map((item, index) => {
          const shots = photoCount(item);
          return (
            <Grid key={item.id} size={{ xs: 12, sm: 6, lg: 4 }}>
              <MotionCard
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                whileHover={{ y: -6, boxShadow: "0 18px 40px rgba(15,23,42,0.1)" }}
                sx={{ p: 1.4, overflow: "hidden", height: "100%" }}
              >
                <Box
                  component={Link}
                  href={`/portfolio/${item.id}`}
                  sx={{ display: "block", height: 168, borderRadius: 2.5, mb: 1.6, overflow: "hidden" }}
                >
                  <CoverPreview src={item.cover} sx={{ width: "100%", height: "100%" }} />
                </Box>
                <Stack spacing={1} sx={{ px: 0.6, pb: 0.4 }}>
                  <Stack direction="row" sx={{ justifyContent: "space-between", gap: 1, alignItems: "flex-start" }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        component={Link}
                        href={`/portfolio/${item.id}`}
                        sx={{ fontWeight: 800, color: "inherit", textDecoration: "none", display: "block" }}
                      >
                        {item.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(item.event_date)} · {item.location}
                      </Typography>
                    </Box>
                    <RowActions
                      onEdit={() => {
                        setSelected(item);
                        setFormOpen(true);
                      }}
                      onEditStoryDetails={() => {
                        setSelected(item);
                        setDetailsFormOpen(true);
                      }}
                      onStatus={() => {
                        setSelected(item);
                        setStatusOpen(true);
                      }}
                      deleteLabel={item.title}
                      onDelete={() => {
                        deleteEntry(item.id);
                        notify("Portfolio entry deleted.");
                      }}
                    />
                  </Stack>
                  <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap" }}>
                    <Chip size="small" label={item.category} sx={{ fontWeight: 700 }} />
                    <Chip size="small" label={item.status} color={item.status === "Published" ? "success" : "default"} />
                    {item.featured ? <Chip size="small" label="Featured" color="warning" /> : null}
                    <Chip size="small" icon={<PhotoLibraryRoundedIcon />} label={`${shots} photos · ${item.sections.length} sections`} />
                  </Stack>
                  <Button
                    component={Link}
                    href={`/portfolio/${item.id}`}
                    size="small"
                    variant="outlined"
                    sx={{ alignSelf: "flex-start", mt: 0.5 }}
                  >
                    Manage gallery
                  </Button>
                </Stack>
              </MotionCard>
            </Grid>
          );
        })}
      </Grid>

      {!visible.length ? (
        <SurfaceCard sx={{ p: 4, mt: 1, textAlign: "center" }}>
          <Typography sx={{ fontWeight: 700, mb: 0.5 }}>No portfolio entries found</Typography>
          <Typography color="text.secondary">Try another filter or add a new client story.</Typography>
        </SurfaceCard>
      ) : null}

      <FormDialog
        open={formOpen}
        title={selected ? "Edit portfolio entry" : "Add portfolio entry"}
        fields={portfolioFields}
        maxWidth="md"
        initialValues={
          selected
            ? portfolioEntryFormInitialValues(selected)
            : {
                category: categoryNames[0] ?? categories[0]?.name ?? "Wedding",
                cover: "",
                featured: "Regular",
                status: "Draft",
                event_date: new Date().toISOString().slice(0, 10),
                photography_team: "",
                cinematography_team: "",
                drone: "No",
                album_type: "Regular Album",
              }
        }
        submitLabel={selected ? "Update entry" : "Add entry"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          const globalMatch = { name: values.category, slug: slugify(values.category) };
          const portfolioCategory =
            findPortfolioCategory(globalMatch) ??
            categories.find((item) => item.name === values.category) ??
            categories[0];
          const patch = portfolioEntryFromFormValues(
            values,
            portfolioCategory?.id ?? 1,
            selected?.cover,
          );
          if (selected) {
            updateEntry(selected.id, patch);
            notify("Portfolio entry updated.");
          } else {
            addEntry((id) => ({
              id,
              sections: [],
              ...patch,
            }));
            notify("Portfolio entry added with dummy gallery data.");
          }
          setFormOpen(false);
        }}
      />

      <FormDialog
        open={detailsFormOpen}
        title="Website story details"
        fields={storyDetailFields}
        maxWidth="sm"
        initialValues={selected ? portfolioEntryFormInitialValues(selected) : {}}
        submitLabel="Save details"
        onClose={() => setDetailsFormOpen(false)}
        onSubmit={(values) => {
          if (!selected) return;
          const globalMatch = { name: values.category, slug: slugify(values.category) };
          const portfolioCategory =
            findPortfolioCategory(globalMatch) ??
            categories.find((item) => item.name === values.category) ??
            categories[0];
          updateEntry(
            selected.id,
            portfolioStoryDetailsFromFormValues(values, portfolioCategory?.id ?? selected.category_id),
          );
          notify("Story details saved.");
          setDetailsFormOpen(false);
        }}
      />

      <StatusDialog
        open={statusOpen}
        title="Update featured status"
        value={selected?.featured ? "Featured" : "Regular"}
        options={FEATURED_STATUSES}
        onClose={() => setStatusOpen(false)}
        onSave={(status) => {
          if (selected) {
            updateEntry(selected.id, { featured: status === "Featured" });
            notify("Featured status updated.");
          }
          setStatusOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
