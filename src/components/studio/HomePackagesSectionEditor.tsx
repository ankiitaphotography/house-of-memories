"use client";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useMemo } from "react";
import { ReorderGrid } from "@/components/common/ReorderGrid";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { formatINR } from "@/lib/format";
import type { PackageTier, WebsiteHomePackageHighlight, WebsiteHomePackages } from "@/types";

function tierOptionLabel(tier: PackageTier, eventName: string) {
  return `${eventName} — ${tier.name} (${formatINR(tier.price)})`;
}

export function HomePackagesSectionEditor({
  value,
  onChange,
}: {
  value: WebsiteHomePackages;
  onChange: (next: WebsiteHomePackages) => void;
}) {
  const { tiers } = usePackageOfferings();
  const { categories } = useCategories();

  const activeTiers = useMemo(
    () =>
      tiers
        .filter((tier) => tier.active)
        .slice()
        .sort((a, b) => {
          const eventA = categories.find((c) => c.id === a.event_id);
          const eventB = categories.find((c) => c.id === b.event_id);
          const orderA = eventA?.display_order ?? a.event_id;
          const orderB = eventB?.display_order ?? b.event_id;
          if (orderA !== orderB) return orderA - orderB;
          return a.display_order - b.display_order;
        }),
    [categories, tiers],
  );

  const eventName = (eventId: number) => categories.find((c) => c.id === eventId)?.name ?? "Event";

  const patch = (partial: Partial<WebsiteHomePackages>) => onChange({ ...value, ...partial });

  const updateHighlight = (index: number, tierId: number) => {
    patch({
      highlights: value.highlights.map((item, i) => (i === index ? { tier_id: tierId } : item)),
    });
  };

  const addHighlight = () => {
    const used = new Set(value.highlights.map((item) => item.tier_id));
    const nextTier = activeTiers.find((tier) => !used.has(tier.id)) ?? activeTiers[0];
    if (!nextTier) return;
    patch({ highlights: [...value.highlights, { tier_id: nextTier.id }] });
  };

  const removeHighlight = (index: number) => {
    patch({ highlights: value.highlights.filter((_, i) => i !== index) });
  };

  return (
    <Stack spacing={2}>
      <SurfaceCard sx={{ p: 1.5 }}>
        <Grid container spacing={1.25}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              label="Section title"
              size="small"
              fullWidth
              value={value.title}
              onChange={(event) => patch({ title: event.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              label="Button label"
              size="small"
              fullWidth
              value={value.cta_label}
              onChange={(event) => patch({ cta_label: event.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Section subtitle"
              size="small"
              fullWidth
              value={value.subtitle}
              onChange={(event) => patch({ subtitle: event.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Button URL"
              size="small"
              fullWidth
              value={value.cta_url}
              onChange={(event) => patch({ cta_url: event.target.value })}
              helperText="Usually /packages"
            />
          </Grid>
        </Grid>
      </SurfaceCard>

      <Box>
        <Stack direction="row" sx={{ mb: 1.25, alignItems: "center", justifyContent: "space-between" }}>
          <Typography variant="body2" color="text.secondary">
            Pick packages from Website Events. Names, prices, and duration update automatically on the home page.
          </Typography>
          <Button size="small" startIcon={<AddRoundedIcon />} onClick={addHighlight} disabled={!activeTiers.length}>
            Add package
          </Button>
        </Stack>
        <ReorderGrid<WebsiteHomePackageHighlight>
          items={value.highlights}
          hint="Drag ⋮⋮ to change card order on the home page."
          getKey={(item, index) => `highlight-${index}-${item.tier_id}`}
          onReorder={(highlights) => patch({ highlights })}
          renderItem={(item, index) => {
            const tier = tiers.find((row) => row.id === item.tier_id);
            const name = tier ? eventName(tier.event_id) : "";
            return (
              <SurfaceCard sx={{ p: 1.5, height: "100%" }}>
                <Stack spacing={1.25}>
                  <Stack direction="row" spacing={0.5} sx={{ alignItems: "flex-start" }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Autocomplete
                        size="small"
                        options={activeTiers}
                        value={tier ?? null}
                        onChange={(_, selected) => {
                          if (selected) updateHighlight(index, selected.id);
                        }}
                        getOptionLabel={(option) => tierOptionLabel(option, eventName(option.event_id))}
                        isOptionEqualToValue={(a, b) => a.id === b.id}
                        renderInput={(params) => <TextField {...params} label="Website package" />}
                      />
                    </Box>
                    <IconButton
                      size="small"
                      aria-label="Remove package"
                      onClick={() => removeHighlight(index)}
                      disabled={value.highlights.length <= 1}
                    >
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                  {tier ? (
                    <Box sx={{ bgcolor: "#F6F1E8", borderRadius: 1.5, p: 1.25 }}>
                      <Typography sx={{ fontWeight: 800 }}>{tier.name}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {formatINR(tier.price)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {name} · {tier.subtitle}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {tier.duration}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="error">
                      Package not found — choose another tier in{" "}
                      <Link href="/offerings">Website Events</Link>.
                    </Typography>
                  )}
                </Stack>
              </SurfaceCard>
            );
          }}
        />
      </Box>
    </Stack>
  );
}