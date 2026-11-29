"use client";

import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { Reveal } from "@/components/website/Reveal";
import { PackageIcon } from "@/components/website/packages/packageIcons";
import { WebsiteChrome, cream, ink, serif } from "@/components/website/portfolio/WebsiteChrome";
import { formatINR } from "@/lib/format";

export default function PackageEventPage() {
  const params = useParams<{ eventSlug: string }>();
  const { events: allEvents, tiers: allTiers, compareRows: allCompare, addons: allAddons, meta } = usePackageOfferings();
  const events = useMemo(
    () => allEvents.filter((item) => item.active).sort((a, b) => a.display_order - b.display_order),
    [allEvents],
  );
  const event = useMemo(
    () => allEvents.find((item) => item.slug === params.eventSlug && item.active) ?? allEvents.find((item) => item.slug === params.eventSlug),
    [allEvents, params.eventSlug],
  );
  const tiers = useMemo(
    () =>
      event
        ? allTiers
            .filter((tier) => tier.event_id === event.id && tier.active)
            .sort((a, b) => a.display_order - b.display_order)
        : [],
    [allTiers, event],
  );
  const compareRows = useMemo(
    () =>
      event
        ? allCompare
            .filter((row) => row.event_id === event.id)
            .sort((a, b) => a.display_order - b.display_order)
        : [],
    [allCompare, event],
  );
  const addons = useMemo(
    () => allAddons.filter((addon) => addon.active).sort((a, b) => a.display_order - b.display_order),
    [allAddons],
  );
  const [includedTab, setIncludedTab] = useState(0);
  const selectedTier = tiers[includedTab] ?? tiers[0];

  if (!event) {
    return (
      <WebsiteChrome>
        <Box sx={{ maxWidth: 720, mx: "auto", px: 2, py: 10, textAlign: "center" }}>
          <Typography sx={{ fontFamily: serif, fontSize: 36, mb: 1 }}>Package not found</Typography>
          <Button component={Link} href="/packages" variant="contained" sx={{ bgcolor: ink, "&:hover": { bgcolor: "#000" } }}>
            Back to packages
          </Button>
        </Box>
      </WebsiteChrome>
    );
  }

  return (
    <WebsiteChrome>
      <Box sx={{ position: "relative", minHeight: { xs: 300, md: 380 }, color: "#fff", display: "flex", alignItems: "flex-end" }}>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${event.cover})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 25%, rgba(0,0,0,0.75))" }} />
        <Box sx={{ position: "relative", maxWidth: 1100, mx: "auto", width: "100%", px: { xs: 2, md: 3 }, pb: 4 }}>
          <Button component={Link} href="/packages" sx={{ color: "#fff", mb: 1.5 }}>
            All events
          </Button>
          <Typography sx={{ fontFamily: serif, fontSize: { xs: 32, md: 48 }, fontWeight: 600, lineHeight: 1.08 }}>
            {event.headline}
          </Typography>
          <Typography sx={{ mt: 1, maxWidth: 560, opacity: 0.88 }}>{event.description}</Typography>
        </Box>
      </Box>

      <Box
        className="hom-hide-scroll"
        sx={{
          borderBottom: "1px solid rgba(20,20,20,0.08)",
          bgcolor: cream,
          position: "sticky",
          top: { xs: 60, sm: 64 },
          zIndex: 15,
          overflowX: "auto",
        }}
      >
        <Stack direction="row" spacing={1} sx={{ maxWidth: 1200, mx: "auto", px: 2, py: 1.25, minWidth: "max-content" }}>
          {events.map((item) => (
            <Button
              key={item.id}
              component={Link}
              href={`/packages/${item.slug}`}
              size="small"
              variant={item.slug === event.slug ? "contained" : "text"}
              startIcon={<PackageIcon name={item.icon} sx={{ fontSize: 16 }} />}
              sx={{
                bgcolor: item.slug === event.slug ? ink : "transparent",
                color: item.slug === event.slug ? "#fff" : ink,
                "&:hover": { bgcolor: item.slug === event.slug ? "#000" : "rgba(20,20,20,0.06)" },
                whiteSpace: "nowrap",
              }}
            >
              {item.name}
            </Button>
          ))}
        </Stack>
      </Box>

      <Box id="plans" sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 }, py: { xs: 5, md: 7 } }}>
        <Reveal>
          <Typography align="center" sx={{ fontFamily: serif, fontSize: { xs: 28, md: 40 }, mb: 1 }}>
            {event.name} packages
          </Typography>
          <Typography align="center" color="text.secondary" sx={{ mb: 4 }}>
            Choose a plan, compare inclusions, then enquire to customise.
          </Typography>
        </Reveal>

        {!tiers.length ? (
          <Typography align="center" color="text.secondary">
            Packages for this event will appear once added in Studio.
          </Typography>
        ) : (
          <Grid container spacing={2}>
            {tiers.map((tier, index) => (
              <Grid key={tier.id} size={{ xs: 12, md: 4 }}>
                <Reveal delay={index * 0.06}>
                  <Box
                    sx={{
                      height: "100%",
                      p: 2.5,
                      borderRadius: 2,
                      bgcolor: "#fff",
                      border: tier.popular ? "1.5px solid #C9A227" : "1px solid rgba(20,20,20,0.08)",
                      position: "relative",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    {tier.popular ? (
                      <Chip
                        size="small"
                        label="Most Popular"
                        sx={{ position: "absolute", top: 12, right: 12, bgcolor: "#C9A227", color: "#fff", fontWeight: 700 }}
                      />
                    ) : null}
                    <Typography sx={{ fontFamily: serif, fontSize: 28, fontWeight: 600 }}>{tier.name}</Typography>
                    <Typography color="text.secondary" sx={{ mb: 1.5 }}>
                      {tier.subtitle}
                    </Typography>
                    <Typography sx={{ fontWeight: 800, fontSize: 28 }}>{formatINR(tier.price)}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {tier.duration}
                    </Typography>
                    <Stack spacing={0.85} sx={{ flex: 1, mb: 2.5 }}>
                      {tier.features.map((feature) => (
                        <Stack key={feature} direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
                          <CheckRoundedIcon sx={{ fontSize: 18, mt: 0.2, color: ink }} />
                          <Typography variant="body2">{feature}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                    <Button
                      href="#included"
                      onClick={() => setIncludedTab(tiers.findIndex((item) => item.id === tier.id))}
                      variant={tier.popular ? "contained" : "outlined"}
                      sx={{
                        bgcolor: tier.popular ? ink : "transparent",
                        color: tier.popular ? "#fff" : ink,
                        borderColor: ink,
                        "&:hover": { bgcolor: tier.popular ? "#000" : "rgba(20,20,20,0.04)" },
                      }}
                    >
                      View what&apos;s included
                    </Button>
                    <Button component={Link} href="/#contact" sx={{ mt: 1, color: ink }}>
                      Book this package
                    </Button>
                  </Box>
                </Reveal>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {selectedTier ? (
        <Box id="included" sx={{ bgcolor: "#EFE8DA", py: { xs: 5, md: 7 } }}>
          <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, md: 3 } }}>
            <Reveal>
              <Typography align="center" sx={{ fontFamily: serif, fontSize: { xs: 28, md: 40 }, mb: 2 }}>
                What&apos;s included
              </Typography>
              <Tabs
                value={Math.min(includedTab, Math.max(tiers.length - 1, 0))}
                onChange={(_, next) => setIncludedTab(next)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  mb: 3,
                  "& .MuiTab-root": { textTransform: "none", fontWeight: 700, color: ink },
                  "& .MuiTabs-indicator": { bgcolor: ink },
                }}
              >
                {tiers.map((tier) => (
                  <Tab key={tier.id} label={tier.name} />
                ))}
              </Tabs>
            </Reveal>
            <Grid container spacing={3} sx={{ alignItems: "center" }}>
              <Grid size={{ xs: 12, md: 7 }}>
                <Stack spacing={1.5}>
                  {selectedTier.included.map((item) => (
                    <Stack
                      key={`${item.label}-${item.value}`}
                      direction="row"
                      spacing={1.5}
                      sx={{
                        alignItems: "center",
                        bgcolor: cream,
                        borderRadius: 1.5,
                        p: 1.5,
                      }}
                    >
                      <Box sx={{ width: 40, height: 40, borderRadius: 1, bgcolor: "#fff", display: "grid", placeItems: "center" }}>
                        <PackageIcon name={item.icon} sx={{ fontSize: 20, color: ink }} />
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 800 }}>{item.label}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {item.value}
                        </Typography>
                      </Box>
                    </Stack>
                  ))}
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, md: 5 }}>
                <Box
                  sx={{
                    height: { xs: 240, md: 320 },
                    borderRadius: 2,
                    overflow: "hidden",
                    backgroundImage: `url(${event.cover})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                />
              </Grid>
            </Grid>
          </Box>
        </Box>
      ) : null}

      {compareRows.length && tiers.length ? (
        <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, md: 3 }, py: { xs: 5, md: 7 } }}>
          <Reveal>
            <Typography align="center" sx={{ fontFamily: serif, fontSize: { xs: 28, md: 40 }, mb: 3 }}>
              Compare packages
            </Typography>
          </Reveal>
          <Box sx={{ overflowX: "auto", borderRadius: 2, bgcolor: "#fff", border: "1px solid rgba(20,20,20,0.08)" }}>
            <Box component="table" sx={{ width: "100%", borderCollapse: "collapse", minWidth: 560 }}>
              <Box component="thead">
                <Box component="tr" sx={{ bgcolor: ink, color: "#fff" }}>
                  <Box component="th" sx={{ textAlign: "left", p: 1.5, fontSize: 13 }}>
                    Feature
                  </Box>
                  {tiers.map((tier) => (
                    <Box key={tier.id} component="th" sx={{ textAlign: "center", p: 1.5, fontSize: 13 }}>
                      {tier.name}
                    </Box>
                  ))}
                </Box>
              </Box>
              <Box component="tbody">
                {compareRows.map((row) => (
                  <Box key={row.id} component="tr" sx={{ borderTop: "1px solid rgba(20,20,20,0.08)" }}>
                    <Box component="td" sx={{ p: 1.5, fontWeight: 700, fontSize: 13 }}>
                      {row.label}
                    </Box>
                    {tiers.map((tier) => {
                      const value = row.values[tier.slug];
                      return (
                        <Box key={tier.id} component="td" sx={{ p: 1.5, textAlign: "center", fontSize: 13 }}>
                          {typeof value === "boolean" ? (
                            value ? (
                              <CheckRoundedIcon sx={{ fontSize: 18, color: "#15803D" }} />
                            ) : (
                              <CloseRoundedIcon sx={{ fontSize: 18, color: "#9CA3AF" }} />
                            )
                          ) : (
                            value || "—"
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      ) : null}

      <Box sx={{ bgcolor: ink, color: "#fff", py: 3 }}>
        <Grid container spacing={2} sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, md: 3 } }}>
          {[
            ["Flexible payment", meta.payment_note],
            ["Photo delivery", meta.delivery_photos],
            ["Video delivery", meta.delivery_video],
            ["Custom plans", meta.customizable_note],
          ].map(([label, value]) => (
            <Grid key={label} size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography sx={{ fontWeight: 800 }}>{label}</Typography>
              <Typography variant="body2" sx={{ opacity: 0.78 }}>
                {value}
              </Typography>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 }, py: { xs: 5, md: 7 } }}>
        <Reveal>
          <Typography align="center" sx={{ fontFamily: serif, fontSize: { xs: 28, md: 40 }, mb: 1 }}>
            Enhance your package
          </Typography>
          <Typography align="center" color="text.secondary" sx={{ mb: 4 }}>
            Optional add-ons managed from Studio.
          </Typography>
        </Reveal>
        <Grid container spacing={2}>
          {addons.map((addon, index) => (
            <Grid key={addon.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Reveal delay={index * 0.04}>
                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{
                    alignItems: "center",
                    p: 2,
                    bgcolor: "#fff",
                    borderRadius: 2,
                    border: "1px solid rgba(20,20,20,0.08)",
                    height: "100%",
                  }}
                >
                  <Box sx={{ width: 44, height: 44, borderRadius: 1.5, bgcolor: "#EFE8DA", display: "grid", placeItems: "center" }}>
                    <PackageIcon name={addon.icon} sx={{ fontSize: 22, color: ink }} />
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 800 }}>{addon.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {addon.price_label}
                    </Typography>
                  </Box>
                </Stack>
              </Reveal>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box sx={{ bgcolor: "#EFE8DA", py: { xs: 5, md: 7 } }}>
        <Box sx={{ maxWidth: 1000, mx: "auto", px: { xs: 2, md: 3 } }}>
          <Typography align="center" sx={{ fontFamily: serif, fontSize: { xs: 28, md: 40 }, mb: 4 }}>
            How it works
          </Typography>
          <Grid container spacing={2}>
            {meta.process_steps.map((step, index) => (
              <Grid key={step.title} size={{ xs: 12, sm: 6, md: 3 }}>
                <Box sx={{ p: 2, bgcolor: cream, borderRadius: 2, height: "100%" }}>
                  <Typography sx={{ fontWeight: 800, mb: 0.75 }}>
                    {index + 1}. {step.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {step.copy}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} sx={{ justifyContent: "center", mt: 4 }}>
            <Button component={Link} href="/#contact" variant="contained" sx={{ bgcolor: ink, "&:hover": { bgcolor: "#000" } }}>
              Enquire now
            </Button>
            <Button component={Link} href="/stories" variant="outlined" sx={{ borderColor: ink, color: ink }}>
              View portfolio
            </Button>
          </Stack>
        </Box>
      </Box>
    </WebsiteChrome>
  );
}
