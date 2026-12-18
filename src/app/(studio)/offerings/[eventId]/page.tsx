"use client";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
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
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { WebsiteActiveSwitch } from "@/components/common/WebsiteActiveSwitch";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { PageHeader } from "@/components/common/PageHeader";
import { RowActions } from "@/components/common/RowActions";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import {
  compareValueToForm,
  formToCompareValue,
  getCompareRowFields,
  packageTierFields,
} from "@/data/forms";
import { formatINR } from "@/lib/format";
import type { PackageCompareRow, PackageIncludedDetail, PackageTier } from "@/types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function includedToText(included: PackageIncludedDetail[]) {
  return included.map((item) => `${item.label} | ${item.value}`).join("\n");
}

function guessIncludedIcon(label: string) {
  const text = label.toLowerCase();
  if (/team|photographer|crew/.test(text)) return "Groups";
  if (/video|film|reel|teaser|cinema/.test(text)) return "Movie";
  if (/duration|hour|day|time/.test(text)) return "Schedule";
  if (/album|book/.test(text)) return "MenuBook";
  if (/drone/.test(text)) return "Flight";
  return "Camera";
}

/** Parses "Label | Value" lines, keeping the existing icon for labels that already exist. */
function textToIncluded(text: string, previous: PackageIncludedDetail[], features: string[]) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (!lines.length) {
    return features.map((feature) => ({ label: feature, value: "", icon: guessIncludedIcon(feature) }));
  }
  return lines.map((line) => {
    const [rawLabel, ...rest] = line.split("|");
    const label = rawLabel.trim();
    const value = rest.join("|").trim();
    const existing = previous.find((item) => item.label.toLowerCase() === label.toLowerCase());
    return { label, value, icon: existing?.icon ?? guessIncludedIcon(label) };
  });
}

export default function OfferingEventDetailPage() {
  const params = useParams<{ eventId: string }>();
  const eventId = Number(params.eventId);
  const { notify } = useFeedback();
  const { events, tiers, compareRows, refresh, addTier, updateTier, deleteTier, setCompareRows } =
    usePackageOfferings();
  const { updateCategory, setCategoryActive } = useCategories();
  const event = events.find((item) => item.id === eventId);
  const [formOpen, setFormOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [selected, setSelected] = useState<PackageTier | null>(null);
  const [selectedCompare, setSelectedCompare] = useState<PackageCompareRow | null>(null);

  const eventTiers = useMemo(
    () =>
      tiers
        .filter((tier) => tier.event_id === eventId)
        .sort((a, b) => a.display_order - b.display_order),
    [eventId, tiers],
  );
  const rows = useMemo(
    () =>
      compareRows
        .filter((row) => row.event_id === eventId)
        .sort((a, b) => a.display_order - b.display_order),
    [compareRows, eventId],
  );
  const compareFields = useMemo(() => getCompareRowFields(eventTiers), [eventTiers]);

  if (!event) {
    return (
      <AnimatedPage>
        <SurfaceCard sx={{ p: 4, textAlign: "center" }}>
          <Typography sx={{ fontWeight: 800, mb: 1 }}>Event not found</Typography>
          <Button component={Link} href="/offerings" variant="contained">
            Back to events
          </Button>
        </SurfaceCard>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      <Button component={Link} href="/offerings" startIcon={<ArrowBackRoundedIcon />} sx={{ mb: 1.5 }}>
        Website events
      </Button>

      <PageHeader
        title={event.name}
        subtitle={event.headline}
        onRefresh={async () => {
          await refresh();
          notify("Packages refreshed.");
        }}
        action={
          <Stack direction="row" spacing={1}>
            <Button component={Link} href={`/packages/${event.slug}`} target="_blank" variant="outlined">
              Preview site
            </Button>
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => {
                setSelected(null);
                setFormOpen(true);
              }}
            >
              Add package
            </Button>
          </Stack>
        }
      />

      <SurfaceCard sx={{ p: 2, mb: 2.5 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <Box sx={{ width: { xs: "100%", md: 260 }, flexShrink: 0 }}>
            <ImageUploadField
              label="Cover image"
              value={event.cover}
              previewHeight={140}
              onChange={(url) => {
                updateCategory(event.id, {
                  name: event.name,
                  slug: event.slug,
                  icon: event.icon,
                  headline: event.headline,
                  description: event.description,
                  display_order: event.display_order,
                  active: event.active,
                  cover: url,
                });
                notify("Cover image updated.");
              }}
            />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1 }}>
              <Typography color="text.secondary">{event.description}</Typography>
              <WebsiteActiveSwitch
                active={event.active}
                onChange={(active) => {
                  setCategoryActive(event.id, active);
                  notify(
                    active
                      ? `${event.name} is active on the website.`
                      : `${event.name} is hidden from the packages list.`,
                  );
                }}
              />
            </Stack>
            <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap" }}>
              <Chip size="small" label={`${eventTiers.length} packages`} />
              <Chip size="small" label={`${rows.length} compare rows`} />
            </Stack>
          </Box>
        </Stack>
      </SurfaceCard>

      <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Package tiers</Typography>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {eventTiers.map((tier) => (
          <Grid key={tier.id} size={{ xs: 12, md: 4 }}>
            <SurfaceCard sx={{ p: 2, height: "100%", border: tier.popular ? "1.5px solid #C9A227" : undefined }}>
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                <Box>
                  <Typography sx={{ fontWeight: 800 }}>{tier.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {tier.subtitle}
                  </Typography>
                </Box>
                <RowActions
                  onEdit={() => {
                    setSelected(tier);
                    setFormOpen(true);
                  }}
                  deleteLabel={tier.name}
                  onDelete={() => {
                    deleteTier(tier.id);
                    notify("Package deleted.");
                  }}
                />
              </Stack>
              {tier.popular ? <Chip size="small" color="warning" label="Most Popular" sx={{ mb: 1 }} /> : null}
              <Typography sx={{ fontWeight: 800, fontSize: 22, mb: 0.5 }}>{formatINR(tier.price)}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.25 }}>
                {tier.duration}
              </Typography>
              <Stack spacing={0.5}>
                {tier.features.map((feature) => (
                  <Typography key={feature} variant="body2">
                    • {feature}
                  </Typography>
                ))}
              </Stack>
            </SurfaceCard>
          </Grid>
        ))}
      </Grid>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1}
        sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, mb: 1.5 }}
      >
        <Typography sx={{ fontWeight: 800 }}>Comparison table</Typography>
        <Button
          variant="outlined"
          startIcon={<AddRoundedIcon />}
          disabled={!eventTiers.length}
          onClick={() => {
            setSelectedCompare(null);
            setCompareOpen(true);
          }}
        >
          Add compare row
        </Button>
      </Stack>
      <SurfaceCard sx={{ p: 2, overflowX: "auto" }}>
        {rows.length && eventTiers.length ? (
          <Box component="table" sx={{ width: "100%", borderCollapse: "collapse", minWidth: 560 }}>
            <Box component="thead">
              <Box component="tr">
                <Box component="th" sx={{ textAlign: "left", py: 1, pr: 2, fontSize: 13 }}>
                  Feature
                </Box>
                {eventTiers.map((tier) => (
                  <Box key={tier.id} component="th" sx={{ textAlign: "center", py: 1, fontSize: 13 }}>
                    {tier.name}
                  </Box>
                ))}
                <Box component="th" sx={{ textAlign: "center", py: 1, fontSize: 13, width: 88 }}>
                  Actions
                </Box>
              </Box>
            </Box>
            <Box component="tbody">
              {rows.map((row) => (
                <Box key={row.id} component="tr" sx={{ borderTop: "1px solid #EEF0F5" }}>
                  <Box component="td" sx={{ py: 1.1, pr: 2, fontSize: 13, fontWeight: 600 }}>
                    {row.label}
                  </Box>
                  {eventTiers.map((tier) => {
                    const value = row.values[tier.slug];
                    return (
                      <Box key={tier.id} component="td" sx={{ py: 1.1, textAlign: "center", fontSize: 13 }}>
                        {typeof value === "boolean" ? (value ? "✓" : "—") : value || "—"}
                      </Box>
                    );
                  })}
                  <Box component="td" sx={{ py: 1.1, textAlign: "center" }}>
                    <RowActions
                      onEdit={() => {
                        setSelectedCompare(row);
                        setCompareOpen(true);
                      }}
                      deleteLabel={row.label}
                      onDelete={() => {
                        setCompareRows(
                          eventId,
                          rows.filter((item) => item.id !== row.id),
                        );
                        notify("Compare row deleted.");
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        ) : (
          <Typography color="text.secondary">
            {eventTiers.length
              ? "No comparison rows yet. Add rows to show the Compare packages table on the public site."
              : "Add at least one package tier before building the comparison table."}
          </Typography>
        )}
      </SurfaceCard>

      <FormDialog
        open={formOpen}
        title={selected ? "Edit package" : "Add package"}
        fields={packageTierFields}
        initialValues={
          selected
            ? {
                ...selected,
                features: selected.features.join("\n"),
                included: includedToText(selected.included ?? []),
                popular: selected.popular ? "Yes" : "No",
                active: selected.active ? "Active" : "Inactive",
              }
            : {
                popular: "No",
                active: "Active",
                display_order: eventTiers.length + 1,
                duration: "2 Days",
                features: "1 Photographer\nEdited Photos\nOnline Gallery",
                included: "Team | 1 Photographer\nPhoto Coverage | Edited Photos\nCoverage Duration | 2 Days",
              }
        }
        submitLabel={selected ? "Update package" : "Add package"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          const features = values.features
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);
          const patch = {
            name: values.name,
            slug: slugify(values.name),
            subtitle: values.subtitle,
            price: Number(values.price) || 0,
            duration: values.duration,
            features,
            included: textToIncluded(values.included ?? "", selected?.included ?? [], features),
            popular: values.popular === "Yes",
            display_order: Number(values.display_order) || 1,
            active: values.active === "Active",
          };
          if (selected) {
            updateTier(selected.id, patch);
            notify("Package updated.");
          } else {
            addTier((id) => ({ id, event_id: event.id, ...patch }));
            notify("Package added.");
          }
          setFormOpen(false);
        }}
      />

      <FormDialog
        open={compareOpen}
        title={selectedCompare ? "Edit compare row" : "Add compare row"}
        fields={compareFields}
        initialValues={
          selectedCompare
            ? {
                label: selectedCompare.label,
                display_order: selectedCompare.display_order,
                ...Object.fromEntries(
                  eventTiers.map((tier) => [
                    `value_${tier.slug}`,
                    compareValueToForm(selectedCompare.values[tier.slug]),
                  ]),
                ),
              }
            : {
                label: "",
                display_order: rows.length + 1,
                ...Object.fromEntries(eventTiers.map((tier) => [`value_${tier.slug}`, ""])),
              }
        }
        submitLabel={selectedCompare ? "Update row" : "Add row"}
        onClose={() => setCompareOpen(false)}
        onSubmit={(values) => {
          const label = values.label.trim();
          if (!label) {
            notify("Feature label is required.");
            return;
          }
          const nextValues: Record<string, string | boolean> = {};
          for (const tier of eventTiers) {
            nextValues[tier.slug] = formToCompareValue(values[`value_${tier.slug}`] ?? "");
          }
          const displayOrder = Number(values.display_order) || rows.length + 1;
          if (selectedCompare) {
            setCompareRows(
              eventId,
              rows
                .map((row) =>
                  row.id === selectedCompare.id
                    ? { ...row, label, values: nextValues, display_order: displayOrder }
                    : row,
                )
                .sort((a, b) => a.display_order - b.display_order),
            );
            notify("Compare row updated.");
          } else {
            const nextId = Math.max(0, ...compareRows.map((row) => row.id)) + 1;
            setCompareRows(
              eventId,
              [
                ...rows,
                {
                  id: nextId,
                  event_id: eventId,
                  label,
                  values: nextValues,
                  display_order: displayOrder,
                },
              ].sort((a, b) => a.display_order - b.display_order),
            );
            notify("Compare row added.");
          }
          setCompareOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
