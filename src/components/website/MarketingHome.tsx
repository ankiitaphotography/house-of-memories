"use client";

import CakeRoundedIcon from "@mui/icons-material/CakeRounded";
import CameraAltRoundedIcon from "@mui/icons-material/CameraAltRounded";
import CardGiftcardRoundedIcon from "@mui/icons-material/CardGiftcardRounded";
import CheckroomRoundedIcon from "@mui/icons-material/CheckroomRounded";
import ChildCareRoundedIcon from "@mui/icons-material/ChildCareRounded";
import DiamondRoundedIcon from "@mui/icons-material/DiamondRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import ParkRoundedIcon from "@mui/icons-material/ParkRounded";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import PlayCircleOutlineRoundedIcon from "@mui/icons-material/PlayCircleOutlineRounded";
import SpaRoundedIcon from "@mui/icons-material/SpaRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import ToysRoundedIcon from "@mui/icons-material/ToysRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { Reveal } from "@/components/website/Reveal";
import { WebsiteFooter } from "@/components/website/WebsiteFooter";
import {
  websiteAbout,
  websiteContact,
  websiteHero,
  websiteNav,
  websitePackages,
  websiteReviews,
  websiteServices,
  websiteSpecialties,
  websiteStats,
  websiteStories,
} from "@/data/website";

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
    <Box
      component="img"
      src={src}
      alt={alt}
      sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block", bgcolor: "#D9D1C4", ...sx }}
    />
  );
}

export function MarketingHome() {
  const { notify } = useFeedback();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", event: "Wedding", message: "" });

  const sendEnquiry = (event: React.FormEvent) => {
    event.preventDefault();
    notify("Enquiry saved as dummy data only for now.");
    setForm({ name: "", email: "", phone: "", event: "Wedding", message: "" });
  };

  return (
    <Box sx={{ bgcolor: cream, color: ink, minHeight: "100dvh", overflowX: "hidden", display: "flex", flexDirection: "column" }}>
      <Box
        component="header"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          bgcolor: "rgba(246,241,232,0.94)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(20,20,20,0.06)",
        }}
      >
        <Stack
          direction="row"
          sx={{
            maxWidth: 1200,
            mx: "auto",
            px: { xs: 1.5, md: 3 },
            py: 1.25,
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            minWidth: 0,
          }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", minWidth: 0 }}>
            <PhotoCameraRoundedIcon sx={{ fontSize: 22, flexShrink: 0 }} />
            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ fontFamily: serif, fontWeight: 700, lineHeight: 1.1, fontSize: { xs: 15, sm: 18 } }}>
                House of Memories
              </Typography>
              <Typography sx={{ fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "text.secondary" }}>
                Photography
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={2.5} sx={{ display: { xs: "none", lg: "flex" }, alignItems: "center" }}>
            {websiteNav.map((item) => (
              <Box key={item.href} component="a" href={item.href} sx={{ fontSize: 14, fontWeight: 600, color: ink }}>
                {item.label}
              </Box>
            ))}
          </Stack>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Button
              component={Link}
              href={user ? "/dashboard" : "/login"}
              size="small"
              sx={{ display: { xs: "none", sm: "inline-flex" }, color: ink }}
            >
              {user ? "Studio" : "Studio login"}
            </Button>
            <Button href="#contact" variant="contained" sx={{ bgcolor: ink, px: { xs: 1.25, sm: 2 }, minWidth: 0, "&:hover": { bgcolor: "#000" } }}>
              Book now
            </Button>
            <IconButton sx={{ display: { lg: "none" } }} onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <MenuRoundedIcon />
            </IconButton>
          </Stack>
        </Stack>
      </Box>

      <Drawer anchor="right" open={menuOpen} onClose={() => setMenuOpen(false)} disableScrollLock>
        <Stack spacing={2} sx={{ width: 260, p: 3 }}>
          {websiteNav.map((item) => (
            <Box key={item.href} component="a" href={item.href} onClick={() => setMenuOpen(false)} sx={{ fontWeight: 700 }}>
              {item.label}
            </Box>
          ))}
          <Button component={Link} href={user ? "/dashboard" : "/login"} variant="outlined">
            {user ? "Open studio" : "Studio login"}
          </Button>
        </Stack>
      </Drawer>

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
          Still, film, books, and air — dummy offerings until the backend is connected.
        </Typography>
        <Grid container spacing={2}>
          {websiteServices.map((item, index) => (
            <Grid key={item.title} size={{ xs: 12, sm: 6, md: 4 }} sx={{ minWidth: 0 }}>
              <Reveal delay={index * 0.06}>
              <Box
                sx={{
                  position: "relative",
                  height: { xs: 220, md: 240 },
                  borderRadius: 1,
                  overflow: "hidden",
                  transition: "transform 280ms ease",
                  "&:hover": { transform: "translateY(-4px)" },
                }}
              >
                <Photo src={item.image} alt={item.title} />
                {item.video ? (
                  <PlayCircleOutlineRoundedIcon sx={{ position: "absolute", top: 12, right: 12, color: "#fff", fontSize: 32 }} />
                ) : null}
                <Box sx={{ position: "absolute", inset: "auto 0 0", p: 2, background: "linear-gradient(transparent, rgba(0,0,0,0.7))", color: "#fff" }}>
                  <Typography sx={{ fontWeight: 800 }}>{item.title}</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.86 }}>
                    {item.copy}
                  </Typography>
                </Box>
              </Box>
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
              About House of Memories
            </Typography>
            <Typography sx={{ fontFamily: serif, fontSize: { xs: 28, sm: 34, md: 42 }, lineHeight: 1.15, mb: 2 }}>
              {websiteAbout.title}
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 480 }}>
              {websiteAbout.copy}
            </Typography>
            <Button href="#contact" variant="contained" sx={{ bgcolor: ink, "&:hover": { bgcolor: "#000" } }}>
              Know our story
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
          <Typography align="center" sx={{ fontFamily: serif, fontSize: { xs: 28, sm: 34, md: 42 }, mb: 4 }}>
            Packages
          </Typography>
          <Grid container spacing={2}>
            {websitePackages.map((item, index) => (
              <Grid key={item.name} size={{ xs: 12, md: 4 }}>
                <Reveal delay={index * 0.08}>
                <Box sx={{ bgcolor: cream, p: 3, height: "100%", borderRadius: 1, transition: "transform 280ms ease", "&:hover": { transform: "translateY(-4px)" } }}>
                  <Typography sx={{ fontFamily: serif, fontSize: 26 }}>{item.name}</Typography>
                  <Typography sx={{ fontWeight: 800, my: 1 }}>{item.price}</Typography>
                  <Typography color="text.secondary" sx={{ mb: 1 }}>
                    {item.detail}
                  </Typography>
                  <Typography variant="caption">{item.days}</Typography>
                </Box>
                </Reveal>
              </Grid>
            ))}
          </Grid>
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
            <Grid key={item.name} size={{ xs: 12, md: 4 }}>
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
