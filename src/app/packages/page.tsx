"use client";

import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useMemo } from "react";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { Reveal } from "@/components/website/Reveal";
import { PackageIcon } from "@/components/website/packages/packageIcons";
import { WebsiteChrome, serif } from "@/components/website/portfolio/WebsiteChrome";

export default function PackagesHomePage() {
  const { events, meta } = usePackageOfferings();
  const activeEvents = useMemo(
    () => events.filter((event) => event.active).sort((a, b) => a.display_order - b.display_order),
    [events],
  );

  return (
    <WebsiteChrome>
      <Box sx={{ position: "relative", minHeight: { xs: 360, md: 460 }, color: "#fff", display: "flex", alignItems: "flex-end" }}>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${meta.hero_image})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 20%, rgba(0,0,0,0.72))" }} />
        <Box sx={{ position: "relative", maxWidth: 1100, mx: "auto", width: "100%", px: { xs: 2, md: 3 }, pb: { xs: 5, md: 7 } }}>
          <Typography sx={{ letterSpacing: "0.18em", textTransform: "uppercase", fontSize: 12, opacity: 0.8, mb: 1 }}>
            Packages
          </Typography>
          <Typography sx={{ fontFamily: serif, fontSize: { xs: 34, md: 52 }, fontWeight: 600, lineHeight: 1.08, maxWidth: 640 }}>
            {meta.hero_title}
          </Typography>
          <Typography sx={{ mt: 1.5, maxWidth: 520, opacity: 0.88 }}>{meta.hero_copy}</Typography>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 }, py: { xs: 5, md: 7 } }}>
        <Reveal>
          <Typography align="center" sx={{ letterSpacing: "0.18em", textTransform: "uppercase", fontSize: 12, color: "text.secondary", mb: 1 }}>
            Choose your event
          </Typography>
          <Typography align="center" sx={{ fontFamily: serif, fontSize: { xs: 28, md: 40 }, mb: 4 }}>
            Photography packages for every occasion
          </Typography>
        </Reveal>

        <Grid container spacing={2}>
          {activeEvents.map((event, index) => (
            <Grid key={event.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Reveal delay={index * 0.04}>
                <Box
                  component={Link}
                  href={`/packages/${event.slug}`}
                  sx={{
                    display: "block",
                    position: "relative",
                    height: 220,
                    borderRadius: 2,
                    overflow: "hidden",
                    color: "#fff",
                    textDecoration: "none",
                    "&:hover .hom-pkg-cover": { transform: "scale(1.04)" },
                  }}
                >
                  <Box
                    className="hom-pkg-cover"
                    sx={{
                      position: "absolute",
                      inset: 0,
                      backgroundImage: `url(${event.cover})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      transition: "transform 420ms ease",
                    }}
                  />
                  <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 30%, rgba(0,0,0,0.78))" }} />
                  <Stack sx={{ position: "absolute", inset: "auto 0 0", p: 2 }} spacing={0.75}>
                    <PackageIcon name={event.icon} sx={{ fontSize: 22 }} />
                    <Typography sx={{ fontFamily: serif, fontSize: 24, fontWeight: 600, lineHeight: 1.1 }}>
                      {event.name}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.86 }}>
                      {event.description}
                    </Typography>
                    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", mt: 0.5 }}>
                      <Typography sx={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 700 }}>
                        View packages
                      </Typography>
                      <ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />
                    </Stack>
                  </Stack>
                </Box>
              </Reveal>
            </Grid>
          ))}
        </Grid>
      </Box>
    </WebsiteChrome>
  );
}
