"use client";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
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
import { useMemo, useState } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { FormDialog } from "@/components/common/FormDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { RowActions } from "@/components/common/RowActions";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { PortfolioEntryCoverCard } from "@/components/studio/PortfolioEntryCoverCard";
import { PortfolioStoryDetailsCard } from "@/components/studio/PortfolioStoryDetailsCard";
import { CoverPreview } from "@/components/common/CoverPreview";
import { displayCoverUrl } from "@/lib/coverUrl";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import {
  getPortfolioFields,
  getPortfolioSectionFields,
  portfolioEntryFormInitialValues,
  portfolioEntryFromFormValues,
  portfolioStoryDetailsFromFormValues,
} from "@/data/forms";
import { PORTFOLIO_SECTION_TYPES } from "@/data/portfolio";
import { apiUrl } from "@/lib/api";
import { sectionDisplayCover } from "@/lib/portfolioMedia";
import { formatDate } from "@/lib/format";
import type { PortfolioSection, PortfolioSectionType } from "@/types";

const sectionFields = getPortfolioSectionFields(PORTFOLIO_SECTION_TYPES);

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function PortfolioEntryDetailPage() {
  const params = useParams<{ entryId: string }>();
  const entryId = Number(params.entryId);
  const { notify } = useFeedback();
  const { names: categoryNames, findPortfolioCategory } = useCategories();
  const { categories, entries, addSection, updateSection, deleteSection, updateEntry } = usePortfolio();
  const entry = entries.find((item) => item.id === entryId);
  const portfolioFields = useMemo(() => getPortfolioFields(categoryNames), [categoryNames]);
  const [formOpen, setFormOpen] = useState(false);
  const [entryFormOpen, setEntryFormOpen] = useState(false);
  const [selected, setSelected] = useState<PortfolioSection | null>(null);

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

  const sections = entry.sections.slice().sort((a, b) => a.display_order - b.display_order);

  const openAdd = () => {
    setSelected(null);
    setFormOpen(true);
  };

  const removeSection = async (section: PortfolioSection) => {
    const uploadUrls = [section.cover, ...section.photos.map((photo) => photo.url)].filter((url) =>
      url?.includes("/uploads/"),
    );
    if (uploadUrls.length) {
      try {
        await fetch(apiUrl("/upload"), {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ urls: uploadUrls }),
        });
      } catch {
        // Still remove the section even if disk cleanup fails.
      }
    }
    deleteSection(entry.id, section.id);
    notify(`${section.name} deleted.`);
  };

  return (
    <AnimatedPage>
      <Button component={Link} href="/portfolio" startIcon={<ArrowBackRoundedIcon />} sx={{ mb: 1.5 }}>
        All entries
      </Button>

      <PageHeader
        title={entry.title}
        subtitle={`${entry.category} · ${formatDate(entry.event_date)} · ${entry.location}`}
        action={
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
            <Button variant="outlined" size="small" onClick={() => setEntryFormOpen(true)}>
              Edit story details
            </Button>
            <Chip
              label={entry.status}
              color={entry.status === "Published" ? "success" : "default"}
              sx={{ fontWeight: 700 }}
            />
          </Stack>
        }
      />

      <PortfolioEntryCoverCard
        entry={entry}
        onChange={(cover) => {
          updateEntry(entry.id, { cover: displayCoverUrl(cover) });
          notify(cover ? "Story banner updated." : "Story banner removed.");
        }}
      />

      <PortfolioStoryDetailsCard
        entry={entry}
        categoryNames={categoryNames}
        onSave={(values) => {
          const globalMatch = { name: values.category, slug: slugify(values.category) };
          const portfolioCategory =
            findPortfolioCategory(globalMatch) ??
            categories.find((item) => item.name === values.category) ??
            categories[0];
          updateEntry(
            entry.id,
            portfolioStoryDetailsFromFormValues(values, portfolioCategory?.id ?? entry.category_id),
          );
          notify("Story details saved.");
        }}
      />

      <SurfaceCard sx={{ p: 2, mb: 2.5 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <Box sx={{ width: { xs: "100%", md: 220 }, height: 140, borderRadius: 2, flexShrink: 0, overflow: "hidden" }}>
            <CoverPreview src={entry.cover} sx={{ width: "100%", height: "100%" }} />
          </Box>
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

      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
        <Typography sx={{ fontWeight: 800 }}>Albums / Sections</Typography>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>
          Add album / section
        </Button>
      </Stack>

      <Grid container spacing={2}>
        {sections.map((section) => (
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
                  backgroundImage: `url(${sectionDisplayCover(section)})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />
              <Stack spacing={0.75} sx={{ px: 0.4, pb: 0.4 }}>
                <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
                  <Typography sx={{ fontWeight: 800 }}>{section.name}</Typography>
                  <RowActions
                    onEdit={() => {
                      setSelected(section);
                      setFormOpen(true);
                    }}
                    deleteLabel={section.name}
                    onDelete={() => void removeSection(section)}
                  />
                </Stack>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {section.description}
                </Typography>
                <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap" }}>
                  <Chip size="small" label={section.section_type} />
                  <Chip size="small" icon={<PhotoLibraryRoundedIcon />} label={`${section.photos.length} photos`} />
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

      {!sections.length ? (
        <SurfaceCard sx={{ p: 4, mt: 1, textAlign: "center" }}>
          <Typography sx={{ fontWeight: 700 }}>No sections yet</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Create an album such as Haldi, Wedding Ceremony, or Couple Photos, then upload its photos.
          </Typography>
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>
            Add album / section
          </Button>
        </SurfaceCard>
      ) : null}

      <FormDialog
        open={entryFormOpen}
        title="Edit story details"
        fields={portfolioFields}
        initialValues={portfolioEntryFormInitialValues(entry)}
        submitLabel="Save details"
        maxWidth="md"
        onClose={() => setEntryFormOpen(false)}
        onSubmit={(values) => {
          const globalMatch = { name: values.category, slug: slugify(values.category) };
          const portfolioCategory =
            findPortfolioCategory(globalMatch) ??
            categories.find((item) => item.name === values.category) ??
            categories[0];
          updateEntry(
            entry.id,
            portfolioEntryFromFormValues(values, portfolioCategory?.id ?? entry.category_id, entry.cover),
          );
          notify("Story details updated.");
          setEntryFormOpen(false);
        }}
      />

      <FormDialog
        open={formOpen}
        title={selected ? "Edit album / section" : "Add album / section"}
        fields={sectionFields}
        initialValues={
          selected
            ? selected
            : {
                section_type: PORTFOLIO_SECTION_TYPES[0],
                display_order: sections.length + 1,
                cover: "",
                description: "",
              }
        }
        submitLabel={selected ? "Update section" : "Add section"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          const name = values.name.trim();
          if (!name) {
            notify("Section name is required.");
            return;
          }
          const baseSlug = slugify(name) || "section";
          const slugTaken = sections.some((section) => section.slug === baseSlug && section.id !== selected?.id);
          const patch = {
            name,
            slug: slugTaken ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug,
            section_type: values.section_type as PortfolioSectionType,
            display_order: Number(values.display_order) || sections.length + 1,
            cover: values.cover.trim(),
            description: values.description.trim(),
          };
          if (selected) {
            updateSection(entry.id, selected.id, patch);
            notify("Section updated.");
          } else {
            addSection(entry.id, (id) => ({ id, entry_id: entry.id, photos: [], ...patch }));
            notify("Section added. Open it to upload photos.");
          }
          setFormOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
