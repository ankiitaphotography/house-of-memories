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
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { packageEventFields } from "@/data/forms";
import type { PackageEvent } from "@/types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function OfferingsEventsPage() {
  const { notify } = useFeedback();
  const { events, tiers, addEvent, updateEvent, deleteEvent } = usePackageOfferings();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState<PackageEvent | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events
      .slice()
      .sort((a, b) => a.display_order - b.display_order)
      .filter((item) => !q || `${item.name} ${item.description}`.toLowerCase().includes(q));
  }, [events, query]);

  return (
    <AnimatedPage>
      <PageHeader
        title="Website Package Events"
        subtitle="Event categories that power the public /packages pages."
        action={
          <Stack direction="row" spacing={1}>
            <Button component={Link} href="/offerings/addons" variant="outlined">
              Manage add-ons
            </Button>
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => {
                setSelected(null);
                setFormOpen(true);
              }}
            >
              Add event
            </Button>
          </Stack>
        }
      />

      <SearchField value={query} onChange={setQuery} placeholder="Search events…" />

      <Grid container spacing={2} sx={{ mt: 0.5 }}>
        {visible.map((event) => {
          const count = tiers.filter((tier) => tier.event_id === event.id).length;
          return (
            <Grid key={event.id} size={{ xs: 12, sm: 6, lg: 4 }}>
              <SurfaceCard sx={{ p: 1.4, height: "100%" }}>
                <Box
                  component={Link}
                  href={`/offerings/${event.id}`}
                  sx={{
                    display: "block",
                    height: 140,
                    borderRadius: 2.5,
                    mb: 1.5,
                    bgcolor: "#E5E7EB",
                    backgroundImage: `url(${event.cover})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                />
                <Stack direction="row" sx={{ justifyContent: "space-between", gap: 1, px: 0.4 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 800 }}>{event.name}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                      {event.description}
                    </Typography>
                    <Stack direction="row" spacing={0.75} useFlexGap sx={{ mt: 1.1, flexWrap: "wrap" }}>
                      <Chip size="small" label={`${count} packages`} />
                      <Chip size="small" label={event.active ? "Active" : "Inactive"} color={event.active ? "success" : "default"} />
                      <Chip size="small" label={`Order ${event.display_order}`} />
                    </Stack>
                    <Button component={Link} href={`/offerings/${event.id}`} size="small" sx={{ mt: 1.2, px: 0 }}>
                      Manage packages →
                    </Button>
                  </Box>
                  <RowActions
                    onEdit={() => {
                      setSelected(event);
                      setFormOpen(true);
                    }}
                    deleteLabel={event.name}
                    onDelete={() => {
                      deleteEvent(event.id);
                      notify("Event and related packages deleted.");
                    }}
                  />
                </Stack>
              </SurfaceCard>
            </Grid>
          );
        })}
      </Grid>

      <FormDialog
        open={formOpen}
        title={selected ? "Edit package event" : "Add package event"}
        fields={packageEventFields}
        initialValues={
          selected
            ? { ...selected, active: selected.active ? "Active" : "Inactive" }
            : { icon: "Favorite", display_order: events.length + 1, active: "Active" }
        }
        submitLabel={selected ? "Update event" : "Add event"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          const patch = {
            name: values.name,
            slug: slugify(values.name),
            icon: values.icon,
            headline: values.headline,
            description: values.description,
            display_order: Number(values.display_order) || 1,
            active: values.active === "Active",
          };
          if (selected) {
            updateEvent(selected.id, patch);
            notify("Event updated.");
          } else {
            addEvent((id) => ({
              id,
              cover: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=80",
              ...patch,
            }));
            notify("Event added.");
          }
          setFormOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
