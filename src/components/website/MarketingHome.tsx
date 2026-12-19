"use client";

import CakeRoundedIcon from "@mui/icons-material/CakeRounded";
import CameraAltRoundedIcon from "@mui/icons-material/CameraAltRounded";
import CardGiftcardRoundedIcon from "@mui/icons-material/CardGiftcardRounded";
import CheckroomRoundedIcon from "@mui/icons-material/CheckroomRounded";
import ChildCareRoundedIcon from "@mui/icons-material/ChildCareRounded";
import DiamondRoundedIcon from "@mui/icons-material/DiamondRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import ParkRoundedIcon from "@mui/icons-material/ParkRounded";
import SpaRoundedIcon from "@mui/icons-material/SpaRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import ToysRoundedIcon from "@mui/icons-material/ToysRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { useWebsiteContent } from "@/components/providers/WebsiteContentProvider";
import { formatINR } from "@/lib/format";
import { Reveal } from "@/components/website/Reveal";
import { ServiceMediaCard } from "@/components/website/ServiceMediaCard";
import { SiteImage } from "@/components/website/SiteMedia";
import { WebsiteFooter } from "@/components/website/WebsiteFooter";
import { WebsiteHeader } from "@/components/website/WebsiteHeader";
import { MarketingHomeLoading } from "@/components/website/MarketingHomeLoading";
import { websiteSpecialties, websiteStats } from "@/data/website";

const cream = "#F6F1E8";
const ink = "#141414";
const serif = "var(--font-serif), Georgia, serif";

const specialtyIcons: Record<string, typeof FavoriteBorderRoundedIcon> = {
  Favorite: FavoriteBorderRoundedIcon,
  Park: ParkRoundedIcon,
  Diamond: DiamondRoundedIcon,
  Spa: SpaRoundedIcon,
  ChildCare: ChildCareRoundedIcon,
  Toys: ToysRoundedIcon,
  CardGiftcard: CardGiftcardRoundedIcon,
  Cake: CakeRoundedIcon,
  Groups: GroupsRoundedIcon,
  Checkroom: CheckroomRoundedIcon,
  Mic: MicRoundedIcon,
  Camera: CameraAltRoundedIcon,
};

function Photo({ src, alt, sx }: { src: string; alt: string; sx?: object }) {
  return (
    <SiteImage
      src={src}
      alt={alt}
      sx={{ width: "100%", height: "100%", bgcolor: "#D9D1C4", ...sx }}
    />
  );
}

export function MarketingHome() {
  const { notify } = useFeedback();
  const { home, ready: homeReady } = useWebsiteContent();
  const { tiers, ready: packagesReady } = usePackageOfferings();
  const { categories, ready: categoriesReady } = useCategories();
  const synced = homeReady && packagesReady && categoriesReady && home !== null;

  const websiteHero = home?.hero;
  const websiteServices = home?.services ?? [];
  const websiteStories = home?.stories ?? [];
  const websiteAbout = home?.about;
  const websiteContact = home?.contact;
  const websitePackagesSection = home?.packages;
  const websiteReviews = useMemo(
    () => (home?.reviews ?? []).filter((item) => item.active !== false && item.quote.trim()),
    [home?.reviews],
  );
  const [form, setForm] = useState({ name: "", email: "", phone: "", event: "Wedding", message: "" });

  const homePackageCards = useMemo(() => {
    if (!websitePackagesSection) return [];
    return websitePackagesSection.highlights
      .map((highlight) => {
        const tier = tiers.find((row) => row.id === highlight.tier_id && row.active);
        if (!tier) return null;
        const event = categories.find((row) => row.id === tier.event_id && row.active);
        const href = event ? `/packages/${event.slug}` : "/packages";
        return { tier, event, href };
      })
      .filter((row): row is NonNullable<typeof row> => row != null);
  }, [categories, tiers, websitePackagesSection]);

  if (!synced || !websiteHero || !websiteAbout || !websiteContact || !websitePackagesSection) {
    return <MarketingHomeLoading />;
  }

  const sendEnquiry = (event: React.FormEvent) => {
    event.preventDefault();
    notify("Enquiry saved as dummy data only for now.");
    setForm({ name: "", email: "", phone: "", event: "Wedding", message: "" });
  };

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      sx={{ bgcolor: cream, color: ink, minHeight: "100dvh", display: "flex", flexDirection: "column" }}
    >
      <WebsiteHeader />

      <Box id="home" sx={{ position: "relative", overflow: "hidden", minHeight: { xs: 520, md: 680 }, color: "#fff" }}>
        <Box
          component={motion.div}
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          sx={{ position: "absolute", inset: 0 }}
        >
          <Photo src={websiteHero.image} alt="Wedding couple" sx={{ position: "absolute", inset: 0, height: "100%" }} />
        </Box>
        <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.18) 70%)" }} />
        <Stack
          direction={{ xs: "column", md: "row" }}
          sx={{
            position: "relative",
            maxWidth: 1200,
            mx: "auto",
            px: { xs: 2, md: 3 },
            py: { xs: 6, md: 14 },
            minHeight: { xs: 520, md: 680 },
            justifyContent: "space-between",
            alignItems: { md: "flex-end" },
          }}
        >
          <Box
            component={motion.div}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            sx={{ maxWidth: 560 }}
          >
            <Typography sx={{ letterSpacing: "0.2em", textTransform: "uppercase", fontSize: 12, mb: 1.5, opacity: 0.8 }}>
              {websiteHero.kicker}
            </Typography>
            <Typography sx={{ fontFamily: serif, fontWeight: 600, fontSize: { xs: 34, sm: 42, md: 64 }, lineHeight: 1.05, mb: 2 }}>
              {websiteHero.title}
            </Typography>
            <Typography sx={{ maxWidth: 440, opacity: 0.88, mb: 2 }}>{websiteHero.copy}</Typography>
            <Stack spacing={0.75} sx={{ mb: 3, opacity: 0.86 }}>
              {websiteHero.points.map((point) => (
                <Typography key={point} variant="body2">
                  • {point}
                </Typography>
              ))}
            </Stack>
            <Stack direction="row" spacing={1.25} useFlexGap sx={{ flexWrap: "wrap" }}>
              <Button component={Link} href="/stories" variant="contained" sx={{ bgcolor: "#fff", color: ink, "&:hover": { bgcolor: cream } }}>
                View portfolio
              </Button>
              <Button href="#contact" variant="outlined" sx={{ color: "#fff", borderColor: "rgba(255,255,255,0.5)" }}>
                Check availability
              </Button>
            </Stack>
          </Box>
          <Typography
            component={motion.p}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            sx={{ fontFamily: serif, fontSize: { xs: 22, md: 28 }, maxWidth: 220, textAlign: { md: "right" }, mt: { xs: 4, md: 0 } }}
          >
            {websiteHero.aside}
          </Typography>
        </Stack>
      </Box>

      <Reveal>
      <Box sx={{ py: { xs: 4, md: 7 }, overflow: "hidden" }}>
        <Typography align="center" sx={{ letterSpacing: "0.22em", textTransform: "uppercase", fontSize: 12, mb: 3, color: "text.secondary" }}>
          Our specialties
        </Typography>
        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            maskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
            WebkitMaskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
          }}
        >
          <Box className="hom-specialties-track" aria-label="Specialties carousel">
            {[...websiteSpecialties, ...websiteSpecialties].map((item, index) => {
              const Icon = specialtyIcons[item.icon] ?? FavoriteBorderRoundedIcon;
              return (
                <Stack
                  key={`${item.label}-${index}`}
                  spacing={0.85}
                  sx={{
                    alignItems: "center",
                    textAlign: "center",
                    flexShrink: 0,
                    width: { xs: 112, sm: 124, md: 132 },
                    px: 1,
                  }}
                >
                  <Icon sx={{ fontSize: { xs: 26, md: 30 }, color: ink }} />
                  <Typography sx={{ fontSize: { xs: 12, md: 13 }, fontWeight: 600, whiteSpace: "nowrap", color: ink }}>
                    {item.label}
                  </Typography>
                </Stack>
              );
            })}
          </Box>
        </Box>
      </Box>
      </Reveal>

      <Reveal>
      <Box id="services" sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 }, pb: { xs: 6, md: 8 } }}>
        <Typography align="center" sx={{ fontFamily: serif, fontSize: { xs: 28, sm: 36, md: 44 }, mb: 1, px: 1 }}>
          Every angle tells a different story
        </Typography>
        <Typography align="center" color="text.secondary" sx={{ mb: 4 }}>
          Still, film, books, and air — crafted for every chapter of your story.
        </Typography>
        <Grid container spacing={2}>
          {websiteServices.map((item, index) => (
            <Grid key={item.title} size={{ xs: 12, sm: 6, md: 4 }} sx={{ minWidth: 0 }}>
              <Reveal delay={index * 0.06}>
                <ServiceMediaCard item={item} />
              </Reveal>
            </Grid>
          ))}
        </Grid>
      </Box>
      </Reveal>

      <Reveal>
      <Box id="portfolio" sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 }, pb: { xs: 6, md: 8 } }}>
        <Typography align="center" sx={{ letterSpacing: "0.2em", textTransform: "uppercase", fontSize: 12, color: "text.secondary" }}>
          Featured stories
        </Typography>
        <Typography align="center" sx={{ fontFamily: serif, fontSize: { xs: 28, sm: 36, md: 44 }, mb: 2, px: 1 }}>
          Real people. Real moments.
        </Typography>
        <Typography align="center" color="text.secondary" sx={{ mb: 4 }}>
          Browse full collections by category on the portfolio pages.
        </Typography>
        <Grid container spacing={2}>
          {websiteStories.map((item, index) => (
            <Grid key={item.title} size={{ xs: 12, sm: 6, md: 4 }} sx={{ minWidth: 0 }}>
              <Reveal delay={index * 0.06}>
              <Box
                component={Link}
                href="/stories"
                sx={{
                  position: "relative",
                  display: "block",
                  height: { xs: 240, md: 300 },
                  borderRadius: 1,
                  overflow: "hidden",
                  color: "#fff",
                  textDecoration: "none",
                  transition: "transform 280ms ease",
                  "&:hover": { transform: "translateY(-4px)" },
                }}
              >
                <Photo src={item.image} alt={item.title} />
                <Box sx={{ position: "absolute", inset: "auto 0 0", p: 2, background: "linear-gradient(transparent, rgba(0,0,0,0.72))" }}>
                  <Typography sx={{ fontWeight: 800 }}>{item.title}</Typography>
                  <Typography variant="body2">{item.copy}</Typography>
                </Box>
              </Box>
              </Reveal>
            </Grid>
          ))}
        </Grid>
        <Stack sx={{ alignItems: "center", mt: 3 }}>
          <Button component={Link} href="/stories" variant="contained" sx={{ bgcolor: ink, "&:hover": { bgcolor: "#000" } }}>
            Explore full portfolio
          </Button>
        </Stack>
      </Box>
      </Reveal>

      <Reveal>
      <Box sx={{ bgcolor: ink, color: "#fff", py: { xs: 4, md: 5 } }}>
        <Grid container spacing={2} sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 } }}>
          {websiteStats.map((item) => (
            <Grid key={item.label} size={{ xs: 6, md: 3 }}>
              <Typography sx={{ fontFamily: serif, fontSize: { xs: 32, md: 40 } }}>{item.value}</Typography>
              <Typography sx={{ opacity: 0.72 }}>{item.label}</Typography>
            </Grid>
          ))}
        </Grid>
      </Box>
      </Reveal>

      <Reveal>
      <Box id="about" sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 }, py: { xs: 6, md: 10 } }}>
        <Grid container spacing={4} sx={{ alignItems: "center" }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography sx={{ letterSpacing: "0.18em", textTransform: "uppercase", fontSize: 12, color: "text.secondary", mb: 1 }}>
              {websiteAbout.eyebrow}
            </Typography>
            <Typography sx={{ fontFamily: serif, fontSize: { xs: 28, sm: 34, md: 42 }, lineHeight: 1.15, mb: 2 }}>
              {websiteAbout.title}
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 480 }}>
              {websiteAbout.copy}
            </Typography>
            <Button
              href={websiteAbout.button_url || "#contact"}
              variant="contained"
              sx={{ bgcolor: ink, "&:hover": { bgcolor: "#000" } }}
            >
              {websiteAbout.button_label || "Know our story"}
            </Button>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack direction="row" spacing={{ xs: 1.25, md: 2 }} sx={{ minWidth: 0 }}>
              <Box sx={{ flex: 1, minWidth: 0, height: { xs: 200, sm: 240, md: 320 }, borderRadius: 1, overflow: "hidden" }}>
                <Photo src={websiteAbout.still} alt="Studio still" />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0, height: { xs: 200, sm: 240, md: 320 }, borderRadius: 1, overflow: "hidden", mt: { md: 4 } }}>
                <Photo src={websiteAbout.image} alt="Album details" />
              </Box>
            </Stack>
          </Grid>
        </Grid>
      </Box>
      </Reveal>

      <Reveal>
      <Box id="packages" sx={{ bgcolor: "#EFE8DA", py: { xs: 6, md: 8 } }}>
        <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 } }}>
          <Typography align="center" sx={{ fontFamily: serif, fontSize: { xs: 28, sm: 34, md: 42 }, mb: 1.5 }}>
            {websitePackagesSection.title}
          </Typography>
          <Typography align="center" color="text.secondary" sx={{ mb: 4 }}>
            {websitePackagesSection.subtitle}
          </Typography>
          <Grid container spacing={2}>
            {homePackageCards.map(({ tier, event, href }, index) => (
              <Grid key={tier.id} size={{ xs: 12, md: 4 }}>
                <Reveal delay={index * 0.08}>
                <Box
                  component={Link}
                  href={href}
                  sx={{
                    display: "block",
                    color: "inherit",
                    textDecoration: "none",
                    bgcolor: cream,
                    p: 3,
                    height: "100%",
                    borderRadius: 1,
                    transition: "transform 280ms ease",
                    "&:hover": { transform: "translateY(-4px)" },
                  }}
                >
                  <Typography sx={{ fontFamily: serif, fontSize: 26 }}>{tier.name}</Typography>
                  {event ? (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                      {event.name}
                    </Typography>
                  ) : null}
                  <Typography sx={{ fontWeight: 800, my: 1 }}>{formatINR(tier.price)}</Typography>
                  <Typography color="text.secondary" sx={{ mb: 1 }}>
                    {tier.subtitle}
                  </Typography>
                  <Typography variant="caption">{tier.duration}</Typography>
                </Box>
                </Reveal>
              </Grid>
            ))}
          </Grid>
          <Stack sx={{ alignItems: "center", mt: 3 }}>
            <Button
              component={Link}
              href={websitePackagesSection.cta_url || "/packages"}
              variant="contained"
              sx={{ bgcolor: ink, "&:hover": { bgcolor: "#000" } }}
            >
              {websitePackagesSection.cta_label}
            </Button>
          </Stack>
        </Box>
      </Box>
      </Reveal>

      <Reveal>
      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 }, py: { xs: 6, md: 8 } }}>
        <Typography align="center" sx={{ fontFamily: serif, fontSize: { xs: 28, sm: 34, md: 42 }, mb: 4, px: 1 }}>
          What our clients say
        </Typography>
        <Grid container spacing={2}>
          {websiteReviews.map((item, index) => (
            <Grid key={item.id} size={{ xs: 12, md: 4 }}>
              <Reveal delay={index * 0.08}>
              <Box sx={{ p: 3, bgcolor: "#fff", height: "100%", borderRadius: 1 }}>
                <Stack direction="row" spacing={0.25} sx={{ mb: 1.5 }}>
                  {Array.from({ length: item.rating }).map((_, starIndex) => (
                    <StarRoundedIcon key={starIndex} sx={{ fontSize: 18, color: "#C9A227" }} />
                  ))}
                </Stack>
                <Typography sx={{ mb: 2 }}>"{item.quote}"</Typography>
                <Typography sx={{ fontWeight: 800 }}>{item.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {item.event}
                </Typography>
              </Box>
              </Reveal>
            </Grid>
          ))}
        </Grid>
      </Box>
      </Reveal>

      <Reveal>
      <Box id="contact" sx={{ position: "relative", overflow: "hidden", color: "#fff", py: { xs: 8, md: 10 } }}>
        <Photo src={websiteContact.ctaImage} alt="Destination landscape" sx={{ position: "absolute", inset: 0, height: "100%" }} />
        <Box sx={{ position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,0.55)" }} />
        <Box sx={{ position: "relative", maxWidth: 720, mx: "auto", px: 2, textAlign: "center" }}>
          <Typography sx={{ fontFamily: serif, fontSize: { xs: 28, sm: 36, md: 48 }, mb: 1.5 }}>
            Let’s create your own beautiful story
          </Typography>
          <Typography sx={{ opacity: 0.86, mb: 3 }}>
            Tell us the date and the feeling you want to keep. Dummy form only — we will connect this to enquiries later.
          </Typography>
          <Box component="form" onSubmit={sendEnquiry} sx={{ bgcolor: "rgba(255,255,255,0.96)", color: ink, p: { xs: 2, md: 3 }, borderRadius: 1, textAlign: "left" }}>
            <Grid container spacing={1.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField label="Name" required fullWidth value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField label="Email" type="email" required fullWidth value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField label="Phone" required fullWidth value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField label="Event" required fullWidth value={form.event} onChange={(event) => setForm({ ...form, event: event.target.value })} />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField label="Message" fullWidth multiline minRows={3} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} />
              </Grid>
            </Grid>
            <Button type="submit" variant="contained" sx={{ mt: 2, bgcolor: ink, "&:hover": { bgcolor: "#000" } }}>
              Book a session
            </Button>
          </Box>
        </Box>
      </Box>
      </Reveal>

      <Box sx={{ flex: 1 }} />
      <WebsiteFooter />
    </Box>
  );
}
