"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { PageHeader } from "@/components/common/PageHeader";
import { SearchField } from "@/components/common/SearchField";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { WebsiteActiveSwitch } from "@/components/common/WebsiteActiveSwitch";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";

export default function OfferingsEventsPage() {
  const { notify } = useFeedback();
  const { categories, refresh, setCategoryActive } = useCategories();
  const { tiers } = usePackageOfferings();
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .slice()
      .sort((a, b) => a.display_order - b.display_order)
      .filter((item) => !q || `${item.name} ${item.description}`.toLowerCase().includes(q));
  }, [categories, query]);

  return (
    <AnimatedPage>
      <PageHeader
        title="Website Package Events"
        subtitle="Categories from the global list. Manage package tiers and compare tables for each event here."
        onRefresh={async () => {
          await refresh();
          notify("Website events refreshed.");
        }}
        action={
          <Stack direction="row" spacing={1}>
            <Button component={Link} href="/offerings/addons" variant="outlined">
              Manage add-ons
            </Button>
            <Button component={Link} href="/categories" variant="contained">
              Manage categories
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
                <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1, px: 0.4 }}>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography sx={{ fontWeight: 800 }}>{event.name}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                      {event.description}
                    </Typography>
                    <Stack direction="row" spacing={0.75} useFlexGap sx={{ mt: 1.1, flexWrap: "wrap" }}>
                      <Chip size="small" label={`${count} packages`} />
                      <Chip size="small" label={`Order ${event.display_order}`} />
                    </Stack>
                    <Button component={Link} href={`/offerings/${event.id}`} size="small" sx={{ mt: 1.2, px: 0 }}>
                      Manage packages →
                    </Button>
                  </Box>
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
              </SurfaceCard>
            </Grid>
          );
        })}
      </Grid>
    </AnimatedPage>
  );
}
