"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import { ScrollToTopButton } from "@/components/website/ScrollToTopButton";
import { websiteContact, websiteNav } from "@/data/website";

const ink = "#141414";
const serif = "var(--font-serif), Georgia, serif";

export function WebsiteFooter() {
  const { user } = useAuth();

  return (
    <Box component="footer" sx={{ bgcolor: ink, color: "rgba(255,255,255,0.78)", py: 5, mt: "auto" }}>
      <Grid container spacing={3} sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 } }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Typography sx={{ fontFamily: serif, color: "#fff", fontSize: 22 }}>House of Memories</Typography>
          <Typography variant="body2" sx={{ mt: 1, maxWidth: 280 }}>
            We freeze your precious memories — wedding, family, and portrait stories across India.
          </Typography>
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <Typography sx={{ color: "#fff", fontWeight: 700, mb: 1 }}>Explore</Typography>
          {websiteNav.map((item) => (
            <Box
              key={item.href}
              component={item.href.startsWith("/") ? Link : "a"}
              href={item.href}
              sx={{ display: "block", mb: 0.75, fontSize: 14, color: "inherit", textDecoration: "none" }}
            >
              {item.label}
            </Box>
          ))}
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Typography sx={{ color: "#fff", fontWeight: 700, mb: 1 }}>Contact</Typography>
          <Typography variant="body2">{websiteContact.phone}</Typography>
          <Typography variant="body2">{websiteContact.email}</Typography>
          <Typography variant="body2">{websiteContact.address}</Typography>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Button
            component={Link}
            href={user ? "/dashboard" : "/login"}
            variant="outlined"
            sx={{ color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}
          >
            {user ? "Open studio" : "Studio login"}
          </Button>
        </Grid>
      </Grid>
      <Typography align="center" variant="caption" sx={{ display: "block", mt: 4, opacity: 0.55 }}>
        © {new Date().getFullYear()} House of Memories. All rights reserved.
      </Typography>
      <ScrollToTopButton />
    </Box>
  );
}
