"use client";

import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { websiteNav } from "@/data/website";

const cream = "#F6F1E8";
const ink = "#141414";
const serif = "var(--font-serif), Georgia, serif";

export function WebsiteHeader() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <Box
        component="header"
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          bgcolor: scrolled ? "rgba(246,241,232,0.97)" : "rgba(246,241,232,0.88)",
          backdropFilter: "blur(14px)",
          borderBottom: scrolled ? "1px solid rgba(20,20,20,0.1)" : "1px solid transparent",
          boxShadow: scrolled ? "0 10px 28px rgba(20,20,20,0.08)" : "none",
          transition: "background-color 220ms ease, box-shadow 220ms ease, border-color 220ms ease",
        }}
      >
        <Stack
          direction="row"
          sx={{
            maxWidth: 1200,
            mx: "auto",
            px: { xs: 1.5, md: 3 },
            py: scrolled ? 1 : 1.25,
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            minWidth: 0,
            transition: "padding 220ms ease",
          }}
        >
          <Stack
            component={Link}
            href="/"
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", minWidth: 0, color: "inherit", textDecoration: "none" }}
          >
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
              <Box
                key={item.href}
                component={item.href.startsWith("/") ? Link : "a"}
                href={item.href}
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: ink,
                  textDecoration: "none",
                  transition: "opacity 160ms ease",
                  "&:hover": { opacity: 0.7 },
                }}
              >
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
            <Button
              component={Link}
              href="/#contact"
              variant="contained"
              sx={{ bgcolor: ink, px: { xs: 1.25, sm: 2 }, minWidth: 0, "&:hover": { bgcolor: "#000" } }}
            >
              Book now
            </Button>
            <IconButton sx={{ display: { lg: "none" }, color: ink }} onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <MenuRoundedIcon />
            </IconButton>
          </Stack>
        </Stack>
      </Box>

      {/* Spacer so content is not hidden under fixed header */}
      <Box sx={{ height: { xs: 60, sm: 64 } }} aria-hidden />

      <Drawer anchor="right" open={menuOpen} onClose={() => setMenuOpen(false)} disableScrollLock>
        <Stack spacing={2} sx={{ width: 260, p: 3, bgcolor: cream }}>
          {websiteNav.map((item) => (
            <Box
              key={item.href}
              component={item.href.startsWith("/") ? Link : "a"}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              sx={{ fontWeight: 700, color: ink, textDecoration: "none" }}
            >
              {item.label}
            </Box>
          ))}
          <Button component={Link} href={user ? "/dashboard" : "/login"} variant="outlined">
            {user ? "Open studio" : "Studio login"}
          </Button>
        </Stack>
      </Drawer>
    </>
  );
}
