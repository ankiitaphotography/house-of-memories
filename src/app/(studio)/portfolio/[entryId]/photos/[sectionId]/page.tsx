"use client";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CheckBoxOutlineBlankRoundedIcon from "@mui/icons-material/CheckBoxOutlineBlankRounded";
import CheckBoxRoundedIcon from "@mui/icons-material/CheckBoxRounded";
import CloudUploadRoundedIcon from "@mui/icons-material/CloudUploadRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import LocalOfferRoundedIcon from "@mui/icons-material/LocalOfferRounded";
import MoreVertRoundedIcon from "@mui/icons-material/MoreVertRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { PageHeader } from "@/components/common/PageHeader";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { POPULAR_PHOTO_TAGS, PORTFOLIO_SECTION_TYPES } from "@/data/portfolio";
import { formatDate } from "@/lib/format";
import type { PortfolioPhoto, PortfolioSectionType } from "@/types";

export default function PortfolioPhotosPage() {
  const params = useParams<{ entryId: string; sectionId: string }>();
  const entryId = Number(params.entryId);
  const sectionId = Number(params.sectionId);
  const { notify } = useFeedback();
  const { categories, entries, updateSection, setSectionPhotos, updateEntry } = usePortfolio();

  const entry = entries.find((item) => item.id === entryId);
  const section = entry?.sections.find((item) => item.id === sectionId);
  const categorySlug =
    categories.find((item) => item.id === entry?.category_id)?.slug ??
    entry?.category.toLowerCase().replace(/[^a-z0-9]+/g, "-") ??
    "weddings";

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [quality, setQuality] = useState("Original");
  const [resize, setResize] = useState("No Resize");
  const [watermark, setWatermark] = useState("Watermark - Small");
  const [autoRotate, setAutoRotate] = useState(true);
  const [tagDraft, setTagDraft] = useState("");
  const [visibleCount, setVisibleCount] = useState(12);
  const [albumName, setAlbumName] = useState(section?.name ?? "");
  const [sectionType, setSectionType] = useState<PortfolioSectionType>(section?.section_type ?? "Event / Function");
  const [displayOrder, setDisplayOrder] = useState(String(section?.display_order ?? 1));
  const [description, setDescription] = useState(section?.description ?? "");

  const photos = section?.photos ?? [];
  const visiblePhotos = photos.slice(0, visibleCount);
  const selectedPhotos = photos.filter((photo) => selectedIds.includes(photo.id));
  const selectedSize = useMemo(
    () => selectedPhotos.reduce((sum, photo) => sum + photo.size_mb, 0),
    [selectedPhotos],
  );

  if (!entry || !section) {
    return (
      <AnimatedPage>
        <SurfaceCard sx={{ p: 4, textAlign: "center" }}>
          <Typography sx={{ fontWeight: 800, mb: 1 }}>Gallery not found</Typography>
          <Button component={Link} href="/portfolio" variant="contained">
            Back to portfolio
          </Button>
        </SurfaceCard>
      </AnimatedPage>
    );
  }

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const selectAll = () => {
    if (selectedIds.length === photos.length) {
      setSelectedIds([]);
      return;
    }
    setSelectedIds(photos.map((photo) => photo.id));
  };

  const simulateUpload = () => {
    setUploading(true);
    setUploadProgress(0);
    let current = 0;
    const timer = window.setInterval(() => {
      current += 10;
      setUploadProgress(current);
      if (current >= 100) {
        window.clearInterval(timer);
        const nextId = Math.max(0, ...photos.map((photo) => photo.id)) + 1;
        const dummy: PortfolioPhoto = {
          id: nextId,
          filename: `DSC_${4600 + nextId}.jpg`,
          url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
          size_mb: 2.15,
          tags: ["new", "upload"],
        };
        setSectionPhotos(entry.id, section.id, [dummy, ...photos]);
        setUploading(false);
        setUploadProgress(0);
        notify("Dummy photo uploaded into this gallery.");
      }
    }, 180);
  };

  const applyTags = (tags: string[]) => {
    if (!selectedIds.length) {
      notify("Select photos first.");
      return;
    }
    setSectionPhotos(
      entry.id,
      section.id,
      photos.map((photo) =>
        selectedIds.includes(photo.id)
          ? { ...photo, tags: [...new Set([...photo.tags, ...tags])] }
          : photo,
      ),
    );
    notify("Tags added to selected photos.");
  };

  const deleteSelected = () => {
    if (!selectedIds.length) {
      notify("Select photos first.");
      return;
    }
    setSectionPhotos(
      entry.id,
      section.id,
      photos.filter((photo) => !selectedIds.includes(photo.id)),
    );
    setSelectedIds([]);
    notify("Selected photos deleted.");
  };

  const saveSection = (publish = false) => {
    updateSection(entry.id, section.id, {
      name: albumName || section.name,
      section_type: sectionType,
      display_order: Number(displayOrder) || section.display_order,
      description,
    });
    if (publish) {
      updateEntry(entry.id, { status: "Published" });
      notify("Section saved and photos published.");
    } else {
      notify("Section saved as draft.");
    }
  };

  return (
    <AnimatedPage>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1}
        sx={{ mb: 1.5, alignItems: { sm: "center" }, justifyContent: "space-between" }}
      >
        <Button component={Link} href={`/portfolio/${entry.id}`} startIcon={<ArrowBackRoundedIcon />}>
          Back to section
        </Button>
        <Typography variant="body2" color="text.secondary">
          Dashboard › Portfolio Entries › {entry.title} › {section.name} › Upload Photos
        </Typography>
      </Stack>

      <PageHeader
        title="Upload Photos"
        subtitle="Manage gallery images for this album section. Dummy upload only until media storage is connected."
      />

      <SurfaceCard sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={1.5}>
          {[
            ["Client / Project", entry.title],
            ["Category", entry.category],
            ["Section / Album", section.name],
            ["Event Date", formatDate(entry.event_date)],
            ["Location", entry.location],
          ].map(([label, value]) => (
            <Grid key={label} size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {label}
              </Typography>
              <Typography sx={{ fontWeight: 700 }}>{value}</Typography>
            </Grid>
          ))}
        </Grid>
      </SurfaceCard>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <SurfaceCard
            sx={{
              p: 2.5,
              mb: 2,
              border: "1.5px dashed #CBD5E1",
              bgcolor: "#F8FAFC",
              textAlign: "center",
              cursor: "pointer",
            }}
            onClick={simulateUpload}
          >
            <CloudUploadRoundedIcon sx={{ fontSize: 36, color: "text.secondary", mb: 1 }} />
            <Typography sx={{ fontWeight: 800, mb: 0.5 }}>
              {uploading ? `Uploading photos… ${uploadProgress}%` : "Drag & drop photos here, or click to browse"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Supported: JPG, JPEG, PNG, WEBP · Max 20MB
            </Typography>
            {uploading ? <LinearProgress variant="determinate" value={uploadProgress} sx={{ mt: 2, borderRadius: 99 }} /> : null}
          </SurfaceCard>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            sx={{ mb: 1.5, alignItems: { sm: "center" }, justifyContent: "space-between" }}
          >
            <Typography sx={{ fontWeight: 800 }}>
              Uploaded Photos ({photos.length})
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
              <Button
                size="small"
                variant="outlined"
                startIcon={selectedIds.length === photos.length ? <CheckBoxRoundedIcon /> : <CheckBoxOutlineBlankRoundedIcon />}
                onClick={selectAll}
              >
                Select All
              </Button>
              <Button size="small" variant="outlined" startIcon={<LocalOfferRoundedIcon />} onClick={() => applyTags(tagDraft.split(",").map((t) => t.trim()).filter(Boolean))}>
                Add Tags
              </Button>
              <Button size="small" variant="outlined" onClick={() => notify("Watermark queued for selected photos (dummy).")}>
                Add Watermark
              </Button>
              <Button size="small" color="error" variant="outlined" startIcon={<DeleteOutlineRoundedIcon />} onClick={deleteSelected}>
                Delete Selected
              </Button>
            </Stack>
          </Stack>

          <Grid container spacing={1.5}>
            {visiblePhotos.map((photo) => {
              const checked = selectedIds.includes(photo.id);
              return (
                <Grid key={photo.id} size={{ xs: 6, sm: 4, md: 3 }}>
                  <SurfaceCard sx={{ p: 1, position: "relative", overflow: "hidden" }}>
                    <Box sx={{ position: "absolute", top: 8, left: 4, zIndex: 1 }}>
                      <Checkbox size="small" checked={checked} onChange={() => toggleSelect(photo.id)} />
                    </Box>
                    <IconButton size="small" sx={{ position: "absolute", top: 6, right: 6, zIndex: 1, bgcolor: "rgba(255,255,255,0.85)" }}>
                      <MoreVertRoundedIcon fontSize="small" />
                    </IconButton>
                    <Box
                      sx={{
                        height: 120,
                        borderRadius: 1.5,
                        mb: 1,
                        bgcolor: "#E5E7EB",
                        backgroundImage: `url(${photo.url})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                    />
                    <Typography noWrap sx={{ fontWeight: 700, fontSize: 12.5 }}>
                      {photo.filename}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {photo.size_mb.toFixed(2)} MB
                    </Typography>
                  </SurfaceCard>
                </Grid>
              );
            })}
          </Grid>

          {visibleCount < photos.length ? (
            <Box sx={{ textAlign: "center", mt: 2 }}>
              <Button variant="outlined" onClick={() => setVisibleCount((count) => count + 12)}>
                Load More Photos
              </Button>
            </Box>
          ) : null}
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2}>
            <SurfaceCard sx={{ p: 2 }}>
              <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Upload Settings</Typography>
              <Stack spacing={1.5}>
                <TextField select label="Quality" size="small" value={quality} onChange={(e) => setQuality(e.target.value)}>
                  {["Original", "High", "Medium"].map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField select label="Resize Image" size="small" value={resize} onChange={(e) => setResize(e.target.value)}>
                  {["No Resize", "2048px", "1600px", "1200px"].map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField select label="Watermark" size="small" value={watermark} onChange={(e) => setWatermark(e.target.value)}>
                  {["No Watermark", "Watermark - Small", "Watermark - Large"].map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
                <FormControlLabel
                  control={<Switch checked={autoRotate} onChange={(_, checked) => setAutoRotate(checked)} />}
                  label="Auto Rotate"
                />
              </Stack>
            </SurfaceCard>

            <SurfaceCard sx={{ p: 2 }}>
              <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Album / Section Details</Typography>
              <Stack spacing={1.5}>
                <TextField label="Album Name" size="small" value={albumName} onChange={(e) => setAlbumName(e.target.value)} />
                <TextField
                  select
                  label="Section Type"
                  size="small"
                  value={sectionType}
                  onChange={(e) => setSectionType(e.target.value as PortfolioSectionType)}
                >
                  {PORTFOLIO_SECTION_TYPES.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField label="Display Order" size="small" type="number" value={displayOrder} onChange={(e) => setDisplayOrder(e.target.value)} />
                <TextField
                  label="Description"
                  size="small"
                  multiline
                  minRows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Stack>
            </SurfaceCard>

            <SurfaceCard sx={{ p: 2 }}>
              <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Photo Tags (Quick Add)</Typography>
              <TextField
                size="small"
                fullWidth
                placeholder="Enter tags separated by commas"
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                sx={{ mb: 1.25 }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
                Popular Tags
              </Typography>
              <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap" }}>
                {POPULAR_PHOTO_TAGS.map((tag) => (
                  <Chip
                    key={tag}
                    size="small"
                    label={tag}
                    onClick={() => applyTags([tag])}
                    sx={{ cursor: "pointer" }}
                  />
                ))}
              </Stack>
            </SurfaceCard>
          </Stack>
        </Grid>
      </Grid>

      <SurfaceCard
        sx={{
          position: "sticky",
          bottom: 12,
          mt: 2.5,
          p: 1.5,
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 1.25,
          alignItems: { md: "center" },
          justifyContent: "space-between",
          zIndex: 5,
        }}
      >
        <Button component={Link} href={`/portfolio/${entry.id}`} startIcon={<ArrowBackRoundedIcon />}>
          Back to Section
        </Button>
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
          {selectedIds.length} photos selected ({selectedSize.toFixed(2)} MB)
        </Typography>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap", justifyContent: { xs: "stretch", md: "flex-end" } }}>
          <Button variant="outlined" onClick={() => saveSection(false)}>
            Save as Draft
          </Button>
          <Button
            variant="outlined"
            component={Link}
            href={`/stories/${categorySlug}/${entry.slug}/${section.slug}`}
            target="_blank"
          >
            Preview Gallery
          </Button>
          <Button variant="contained" onClick={() => saveSection(true)}>
            Publish Photos
          </Button>
        </Stack>
      </SurfaceCard>
    </AnimatedPage>
  );
}
