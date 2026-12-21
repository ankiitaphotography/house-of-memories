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
import { SearchField } from "@/components/common/SearchField";
import { CoverPreview } from "@/components/common/CoverPreview";
import { ReorderGrid } from "@/components/common/ReorderGrid";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { WebsiteActiveSwitch } from "@/components/common/WebsiteActiveSwitch";
import { useAssignments } from "@/components/providers/AssignmentsProvider";
import { useBookings } from "@/components/providers/BookingsProvider";
import { useCategories, type GlobalCategory } from "@/components/providers/CategoriesProvider";
import { useEnquiries } from "@/components/providers/EnquiriesProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { packageEventFields } from "@/data/forms";
import { displayCoverUrl } from "@/lib/coverUrl";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function CategoriesPage() {
  const { notify } = useFeedback();
  const { categories, refresh, addCategory, updateCategory, setCategoryActive, deleteCategory, reorderCategories } =
    useCategories();
  const { tiers } = usePackageOfferings();
  const { replaceRows: replaceBookings } = useBookings();
  const { replaceRows: replaceEnquiries } = useEnquiries();
  const { replaceRows: replaceAssignments } = useAssignments();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState<GlobalCategory | null>(null);

  const sorted = useMemo(
    () => categories.slice().sort((a, b) => a.display_order - b.display_order),
    [categories],
  );

  const isFiltering = Boolean(query.trim());

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sorted.filter(
      (item) =>
        !q ||
        `${item.name} ${item.description} ${item.headline}`.toLowerCase().includes(q),
    );
  }, [sorted, query]);

  const renderCategoryCard = (category: GlobalCategory) => {
    const packageCount = tiers.filter((tier) => tier.event_id === category.id).length;
    return (
      <SurfaceCard sx={{ p: 1.4, height: "100%" }}>
        <CoverPreview
          src={category.cover}
          sx={{ height: 140, borderRadius: 2.5, mb: 1.5, overflow: "hidden" }}
        />
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1, px: 0.4 }}>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography sx={{ fontWeight: 800 }}>{category.name}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
              {category.description}
            </Typography>
            <Stack direction="row" spacing={0.75} useFlexGap sx={{ mt: 1.1, flexWrap: "wrap" }}>
              <Chip size="small" label={`${packageCount} packages`} />
              <Chip size="small" label={`Order ${category.display_order}`} />
            </Stack>
            <Stack direction="row" spacing={1} sx={{ mt: 1.2 }}>
              <Button component={Link} href={`/offerings/${category.id}`} size="small" sx={{ px: 0 }}>
                Website packages →
              </Button>
            </Stack>
          </Box>
          <Stack spacing={0.5} sx={{ alignItems: "flex-end" }}>
            <WebsiteActiveSwitch
              active={category.active}
              onChange={(active) => {
                setCategoryActive(category.id, active);
                notify(
                  active
                    ? `${category.name} is active on the website.`
                    : `${category.name} is hidden from the packages list.`,
                );
              }}
            />
            <RowActions
              onEdit={() => {
                setSelected(category);
                setFormOpen(true);
              }}
              deleteLabel={category.name}
              onDelete={() => {
                const removed = deleteCategory(category.id);
                if (removed) removeEventTypeEverywhere(removed.name);
                notify("Category removed from website packages and portfolio.");
              }}
            />
          </Stack>
        </Stack>
      </SurfaceCard>
    );
  };

  const renameEventType = (previousName: string, nextName: string) => {
    if (previousName === nextName) return;
    replaceBookings((prev) =>
      prev.map((row) => (row.event_type === previousName ? { ...row, event_type: nextName } : row)),
    );
    replaceEnquiries((prev) =>
      prev.map((row) => (row.event_type === previousName ? { ...row, event_type: nextName } : row)),
    );
    replaceAssignments((prev) =>
      prev.map((row) => (row.event_type === previousName ? { ...row, event_type: nextName } : row)),
    );
  };

  const removeEventTypeEverywhere = (name: string) => {
    replaceBookings((prev) =>
      prev.map((row) => (row.event_type === name ? { ...row, event_type: "" } : row)),
    );
    replaceEnquiries((prev) =>
      prev.map((row) => (row.event_type === name ? { ...row, event_type: "" } : row)),
    );
    replaceAssignments((prev) =>
      prev.map((row) => (row.event_type === name ? { ...row, event_type: "" } : row)),
    );
  };

  return (
    <AnimatedPage>
      <PageHeader
        title="Categories"
        subtitle="One list for booking event types, website package events, and portfolio categories."
        onRefresh={async () => {
          await refresh();
          notify("Categories refreshed.");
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
            Add category
          </Button>
        }
      />

      <SearchField value={query} onChange={setQuery} placeholder="Search categories…" />

      <Box sx={{ mt: 0.5 }}>
        {isFiltering ? (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.25 }}>
              Clear search to drag and reorder categories on the website.
            </Typography>
            <Grid container spacing={2}>
              {visible.map((category) => (
                <Grid key={category.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                  {renderCategoryCard(category)}
                </Grid>
              ))}
            </Grid>
          </>
        ) : (
          <ReorderGrid
            items={sorted}
            hint="Drag ⋮⋮ to set category order on Packages, Stories, and booking event lists."
            getKey={(category) => String(category.id)}
            onReorder={(next) => {
              reorderCategories(next.map((row) => row.id));
              notify("Category order updated.");
            }}
            renderItem={(category) => renderCategoryCard(category)}
          />
        )}
      </Box>

      <FormDialog
        open={formOpen}
        title={selected ? "Edit category" : "Add category"}
        fields={packageEventFields}
        initialValues={
          selected
            ? { ...selected, active: selected.active ? "Active" : "Inactive", cover: displayCoverUrl(selected.cover) }
            : {
                icon: "Favorite",
                display_order: categories.length + 1,
                active: "Active",
                headline: "",
                description: "",
                cover: "",
              }
        }
        submitLabel={selected ? "Update category" : "Add category"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          const input = {
            name: values.name.trim(),
            slug: slugify(values.name),
            icon: values.icon,
            headline: values.headline.trim() || `${values.name.trim()} Photography Packages`,
            description: values.description,
            cover: values.cover.trim(),
            display_order: Number(values.display_order) || 1,
            active: values.active === "Active",
          };
          if (!input.name) {
            notify("Category name is required.");
            return;
          }
          if (!input.cover) {
            notify("Cover image URL is required.");
            return;
          }
          if (selected) {
            const renamed = updateCategory(selected.id, input);
            if (renamed) renameEventType(renamed.previousName, renamed.nextName);
            notify("Category updated across studio and website.");
          } else {
            addCategory(input);
            notify("Category added. It now appears in Website Events and Portfolio.");
          }
          setFormOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
