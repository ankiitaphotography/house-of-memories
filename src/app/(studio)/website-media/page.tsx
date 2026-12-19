"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { FormDialog } from "@/components/common/FormDialog";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { PageHeader } from "@/components/common/PageHeader";
import { ReorderGrid } from "@/components/common/ReorderGrid";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { HomePackagesSectionEditor } from "@/components/studio/HomePackagesSectionEditor";
import { HomeReviewsEditor } from "@/components/studio/HomeReviewsEditor";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { useWebsiteContent } from "@/components/providers/WebsiteContentProvider";
import { packageMetaFields } from "@/data/forms";
import { websiteHomeContent as homeSeed } from "@/data/website";
import type { WebsiteHomeContent, WebsiteHomeService, WebsiteHomeStory } from "@/types";

type MediaTab = "home" | "packages" | "categories";

function ImageCard({
  title,
  subtitle,
  value,
  onChange,
}: {
  title: string;
  subtitle?: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <SurfaceCard sx={{ p: 1.5, height: "100%" }}>
      {subtitle ? (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {subtitle}
        </Typography>
      ) : null}
      <ImageUploadField label={title} value={value} onChange={onChange} />
    </SurfaceCard>
  );
}

export default function WebsiteMediaPage() {
  const { notify } = useFeedback();
  const { home, refresh: refreshHome, replaceHome } = useWebsiteContent();
  const { meta, updateMeta, refresh: refreshPackages } = usePackageOfferings();
  const { categories, names: categoryNames, refresh: refreshCategories, updateCategory } = useCategories();
  const [tab, setTab] = useState<MediaTab>("home");
  const [draft, setDraft] = useState<WebsiteHomeContent>(home ?? homeSeed);
  const [packagesOpen, setPackagesOpen] = useState(false);
  const [categoryDrafts, setCategoryDrafts] = useState<Record<number, string>>({});

  useEffect(() => {
    if (home) setDraft(home);
  }, [home]);

  useEffect(() => {
    const next: Record<number, string> = {};
    for (const category of categories) next[category.id] = category.cover;
    setCategoryDrafts(next);
  }, [categories]);

  const sortedCategories = useMemo(
    () => categories.slice().sort((a, b) => a.display_order - b.display_order),
    [categories],
  );

  const saveHome = () => {
    replaceHome(draft);
    notify("Home page media saved. Public site updates immediately.");
  };

  const updateService = (index: number, patch: Partial<WebsiteHomeService>) => {
    setDraft((prev) => ({
      ...prev,
      services: prev.services.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const updateStory = (index: number, patch: Partial<WebsiteHomeStory>) => {
    setDraft((prev) => ({
      ...prev,
      stories: prev.stories.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  return (
    <AnimatedPage>
      <PageHeader
        title="Website Media"
        subtitle="Upload images from your computer for each public page. Replacing a file updates the live site banner or section."
        onRefresh={async () => {
          await Promise.all([refreshHome(), refreshPackages(), refreshCategories()]);
          notify("Website media refreshed.");
        }}
        action={
          tab === "home" ? (
            <Button variant="contained" onClick={saveHome}>
              Save home media
            </Button>
          ) : tab === "packages" ? (
            <Button variant="contained" onClick={() => setPackagesOpen(true)}>
              Edit packages copy
            </Button>
          ) : (
            <Button component={Link} href="/categories" variant="outlined">
              Manage categories
            </Button>
          )
        }
      />

      <Tabs
        value={tab}
        onChange={(_, value: MediaTab) => setTab(value)}
        sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab value="home" label="Home" />
        <Tab value="packages" label="Packages" />
        <Tab value="categories" label="Categories" />
      </Tabs>

      {tab === "home" ? (
        <Stack spacing={3}>
          <Box>
            <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Hero banner</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <ImageCard
                  title="Home hero"
                  subtitle="Full-bleed banner on the marketing home page"
                  value={draft.hero.image}
                  onChange={(image) => setDraft((prev) => ({ ...prev, hero: { ...prev.hero, image } }))}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <SurfaceCard sx={{ p: 1.5, height: "100%" }}>
                  <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Hero copy</Typography>
                  <Stack spacing={1.25}>
                    <TextField
                      label="Kicker"
                      size="small"
                      fullWidth
                      value={draft.hero.kicker}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, hero: { ...prev.hero, kicker: event.target.value } }))
                      }
                    />
                    <TextField
                      label="Title"
                      size="small"
                      fullWidth
                      value={draft.hero.title}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, hero: { ...prev.hero, title: event.target.value } }))
                      }
                    />
                    <TextField
                      label="Copy"
                      size="small"
                      fullWidth
                      multiline
                      minRows={2}
                      value={draft.hero.copy}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, hero: { ...prev.hero, copy: event.target.value } }))
                      }
                    />
                    <TextField
                      label="Aside"
                      size="small"
                      fullWidth
                      value={draft.hero.aside}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, hero: { ...prev.hero, aside: event.target.value } }))
                      }
                    />
                    <TextField
                      label="Points (one per line)"
                      size="small"
                      fullWidth
                      multiline
                      minRows={3}
                      value={draft.hero.points.join("\n")}
                      onChange={(event) =>
                        setDraft((prev) => ({
                          ...prev,
                          hero: {
                            ...prev.hero,
                            points: event.target.value
                              .split("\n")
                              .map((line) => line.trim())
                              .filter(Boolean),
                          },
                        }))
                      }
                    />
                  </Stack>
                </SurfaceCard>
              </Grid>
            </Grid>
          </Box>

          <Box>
            <Typography sx={{ fontWeight: 800, mb: 1.5 }}>About images</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <ImageCard
                  title="About still"
                  value={draft.about.still}
                  onChange={(still) => setDraft((prev) => ({ ...prev, about: { ...prev.about, still } }))}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <ImageCard
                  title="About image"
                  value={draft.about.image}
                  onChange={(image) => setDraft((prev) => ({ ...prev, about: { ...prev.about, image } }))}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <SurfaceCard sx={{ p: 1.5 }}>
                  <Stack spacing={1.25}>
                    <TextField
                      label="Section title"
                      size="small"
                      fullWidth
                      value={draft.about.eyebrow}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, about: { ...prev.about, eyebrow: event.target.value } }))
                      }
                    />
                    <TextField
                      label="Main title"
                      size="small"
                      fullWidth
                      value={draft.about.title}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, about: { ...prev.about, title: event.target.value } }))
                      }
                    />
                    <TextField
                      label="Short description"
                      size="small"
                      fullWidth
                      multiline
                      minRows={2}
                      value={draft.about.copy}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, about: { ...prev.about, copy: event.target.value } }))
                      }
                    />
                    <TextField
                      label="Button label"
                      size="small"
                      fullWidth
                      value={draft.about.button_label}
                      onChange={(event) =>
                        setDraft((prev) => ({
                          ...prev,
                          about: { ...prev.about, button_label: event.target.value },
                        }))
                      }
                    />
                    <TextField
                      label="Button URL"
                      size="small"
                      fullWidth
                      value={draft.about.button_url}
                      onChange={(event) =>
                        setDraft((prev) => ({
                          ...prev,
                          about: { ...prev.about, button_url: event.target.value },
                        }))
                      }
                    />
                  </Stack>
                </SurfaceCard>
              </Grid>
            </Grid>
          </Box>

          <Box>
            <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Home packages section</Typography>
            <HomePackagesSectionEditor
              value={draft.packages}
              onChange={(packages) => setDraft((prev) => ({ ...prev, packages }))}
            />
          </Box>

          <HomeReviewsEditor
            value={draft.reviews}
            eventTypes={categoryNames}
            onChange={(reviews) => setDraft((prev) => ({ ...prev, reviews }))}
          />

          <Box>
            <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Contact banner</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <ImageCard
                  title="Contact CTA image"
                  value={draft.contact.ctaImage}
                  onChange={(ctaImage) =>
                    setDraft((prev) => ({ ...prev, contact: { ...prev.contact, ctaImage } }))
                  }
                />
              </Grid>
            </Grid>
          </Box>

          <Box>
            <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Services section images</Typography>
            <ReorderGrid
              items={draft.services}
              hint="Drag the ⋮⋮ handle to change the order on the public home page. Click Save home media when you are done."
              getKey={(item, index) => `service-${index}-${item.title}`}
              onReorder={(services) => setDraft((prev) => ({ ...prev, services }))}
              renderItem={(item, index) => (
                <SurfaceCard sx={{ p: 1.5, height: "100%" }}>
                  <Stack spacing={1.25}>
                    <ImageUploadField
                      label="Image"
                      value={item.image}
                      onChange={(image) => updateService(index, { image })}
                    />
                    <TextField
                      label="Title"
                      size="small"
                      fullWidth
                      value={item.title}
                      onChange={(event) => updateService(index, { title: event.target.value })}
                    />
                    <TextField
                      label="Short description"
                      size="small"
                      fullWidth
                      value={item.copy}
                      onChange={(event) => updateService(index, { copy: event.target.value })}
                    />
                    <TextField
                      label="Video link (optional)"
                      size="small"
                      fullWidth
                      multiline
                      minRows={2}
                      value={item.video_url ?? ""}
                      onChange={(event) => updateService(index, { video_url: event.target.value })}
                      helperText="YouTube or Instagram URL, or paste an embed iframe. Upload image above as the thumbnail; without a link, only the image shows."
                      placeholder="https://www.youtube.com/watch?v=… or Instagram reel link"
                    />
                  </Stack>
                </SurfaceCard>
              )}
            />
          </Box>

          <Box>
            <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Featured stories images</Typography>
            <ReorderGrid
              items={draft.stories}
              hint="Drag the ⋮⋮ handle to reorder featured stories on the home page."
              getKey={(item, index) => `story-${index}-${item.title}`}
              onReorder={(stories) => setDraft((prev) => ({ ...prev, stories }))}
              renderItem={(item, index) => (
                <SurfaceCard sx={{ p: 1.5, height: "100%" }}>
                  <Stack spacing={1.25}>
                    <ImageUploadField
                      label="Image"
                      value={item.image}
                      onChange={(image) => updateStory(index, { image })}
                    />
                    <TextField
                      label="Title"
                      size="small"
                      fullWidth
                      value={item.title}
                      onChange={(event) => updateStory(index, { title: event.target.value })}
                    />
                    <TextField
                      label="Short description"
                      size="small"
                      fullWidth
                      value={item.copy}
                      onChange={(event) => updateStory(index, { copy: event.target.value })}
                    />
                  </Stack>
                </SurfaceCard>
              )}
            />
          </Box>

          <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
            <Button variant="contained" onClick={saveHome}>
              Save home media
            </Button>
          </Stack>
        </Stack>
      ) : null}

      {tab === "packages" ? (
        <Stack spacing={2}>
          <SurfaceCard sx={{ p: 2 }}>
            <Typography sx={{ fontWeight: 800, mb: 0.5 }}>Packages page banner</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Shown on the public /packages page. Event covers are edited under Categories.
            </Typography>
            <Box sx={{ mb: 2 }}>
              <ImageUploadField
                label="Packages banner"
                value={meta.hero_image}
                onChange={(hero_image) => {
                  updateMeta({ hero_image });
                  notify("Packages banner image updated.");
                }}
              />
            </Box>
            <Typography sx={{ fontWeight: 700, mb: 0.5 }}>{meta.hero_title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {meta.hero_copy}
            </Typography>
            <Button variant="contained" onClick={() => setPackagesOpen(true)}>
              Edit packages copy
            </Button>
          </SurfaceCard>
        </Stack>
      ) : null}

      {tab === "categories" ? (
        <Grid container spacing={2}>
          {sortedCategories.map((category) => (
            <Grid key={category.id} size={{ xs: 12, sm: 6, lg: 4 }}>
              <SurfaceCard sx={{ p: 1.5, height: "100%" }}>
                <Typography sx={{ fontWeight: 800 }}>{category.name}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Packages + portfolio cover
                </Typography>
                <Box sx={{ mb: 1.25 }}>
                  <ImageUploadField
                    label="Cover image"
                    value={categoryDrafts[category.id] ?? category.cover}
                    onChange={(cover) => {
                      setCategoryDrafts((prev) => ({ ...prev, [category.id]: cover }));
                      updateCategory(category.id, {
                        name: category.name,
                        slug: category.slug,
                        icon: category.icon,
                        headline: category.headline,
                        description: category.description,
                        display_order: category.display_order,
                        active: category.active,
                        cover,
                      });
                      notify(`${category.name} cover updated.`);
                    }}
                  />
                </Box>
                <Button component={Link} href={`/offerings/${category.id}`} size="small">
                  Packages →
                </Button>
              </SurfaceCard>
            </Grid>
          ))}
        </Grid>
      ) : null}

      <FormDialog
        open={packagesOpen}
        title="Edit packages banner"
        fields={packageMetaFields}
        initialValues={{
          hero_title: meta.hero_title,
          hero_copy: meta.hero_copy,
          hero_image: meta.hero_image,
          payment_note: meta.payment_note,
          delivery_photos: meta.delivery_photos,
          delivery_video: meta.delivery_video,
          customizable_note: meta.customizable_note,
        }}
        submitLabel="Save packages banner"
        onClose={() => setPackagesOpen(false)}
        onSubmit={(values) => {
          updateMeta({
            hero_title: values.hero_title.trim(),
            hero_copy: values.hero_copy.trim(),
            hero_image: values.hero_image.trim(),
            payment_note: values.payment_note.trim(),
            delivery_photos: values.delivery_photos.trim(),
            delivery_video: values.delivery_video.trim(),
            customizable_note: values.customizable_note.trim(),
          });
          notify("Packages page banner saved.");
          setPackagesOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
