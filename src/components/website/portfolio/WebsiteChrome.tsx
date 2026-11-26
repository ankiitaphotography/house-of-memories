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
import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/components/providers/AuthProvider";
import { WebsiteFooter } from "@/components/website/WebsiteFooter";
import { websiteNav } from "@/data/website";

export const cream = "#F6F1E8";
export const ink = "#141414";
export const serif = "var(--font-serif), Georgia, serif";

export function WebsiteChrome({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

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
          }}
        >
          <Stack component={Link} href="/" direction="row" spacing={1} sx={{ alignItems: "center", minWidth: 0, color: "inherit", textDecoration: "none" }}>
            <PhotoCameraRoundedIcon sx={{ fontSize: 22 }} />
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
                sx={{ fontSize: 14, fontWeight: 600, color: ink, textDecoration: "none" }}
              >
                {item.label}
              </Box>
            ))}
          </Stack>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Button component={Link} href={user ? "/dashboard" : "/login"} size="small" sx={{ display: { xs: "none", sm: "inline-flex" }, color: ink }}>
              {user ? "Studio" : "Studio login"}
            </Button>
            <Button component={Link} href="/#contact" variant="contained" sx={{ bgcolor: ink, px: { xs: 1.25, sm: 2 }, minWidth: 0, "&:hover": { bgcolor: "#000" } }}>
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

      <Box
        component={motion.div}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        sx={{ flex: 1 }}
      >
        {children}
      </Box>
      <WebsiteFooter />
    </Box>
  );
}
