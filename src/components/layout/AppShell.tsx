"use client";

import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/common/BrandMark";
import { useAuth } from "@/components/providers/AuthProvider";
import { SIDEBAR_WIDTH, Sidebar } from "@/components/layout/Sidebar";

const SIDEBAR_PREF_KEY = "hom.sidebarOpen";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const saved = window.localStorage.getItem(SIDEBAR_PREF_KEY);
    if (saved === "false") setDesktopOpen(false);
  }, []);

  const toggleMenu = () => {
    if (window.matchMedia("(min-width: 900px)").matches) {
      setDesktopOpen((open) => {
        const next = !open;
        window.localStorage.setItem(SIDEBAR_PREF_KEY, String(next));
        return next;
      });
      return;
    }
    setMobileOpen((open) => !open);
  };

  return (
    <Box sx={{ minHeight: "100dvh", bgcolor: "background.default", overflowX: "hidden" }}>
      <Sidebar
        mobileOpen={mobileOpen}
        desktopOpen={desktopOpen}
        onClose={() => {
          setMobileOpen(false);
          if (window.matchMedia("(min-width: 900px)").matches) {
            setDesktopOpen(false);
            window.localStorage.setItem(SIDEBAR_PREF_KEY, "false");
          }
        }}
      />

      <Box
        sx={{
          ml: { md: desktopOpen ? `${SIDEBAR_WIDTH}px` : 0 },
          width: { xs: "100%", md: desktopOpen ? `calc(100% - ${SIDEBAR_WIDTH}px)` : "100%" },
          transition: "margin-left 280ms ease, width 280ms ease",
        }}
      >
        <Box
          sx={{
            position: "sticky",
            top: 0,
            zIndex: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            px: { xs: 1.5, md: 2.5 },
            py: 1,
            bgcolor: "rgba(255,255,255,0.94)",
            backdropFilter: "blur(10px)",
            borderBottom: "1px solid #EEF0F5",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, minWidth: 0 }}>
            <IconButton
              onClick={toggleMenu}
              aria-label={desktopOpen || mobileOpen ? "Hide menu" : "Show menu"}
              sx={{ bgcolor: "#F8FAFC", border: "1px solid #EEF0F5" }}
            >
              <MenuRoundedIcon />
            </IconButton>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
              <Box sx={{ display: { xs: "block", md: desktopOpen ? "none" : "block" } }}>
                <BrandMark size={28} />
              </Box>
              <Typography noWrap sx={{ fontWeight: 800, fontSize: 14 }}>
                House of Memories
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              bgcolor: "#0B1220",
              color: "white",
              display: "grid",
              placeItems: "center",
              fontSize: 11,
              fontWeight: 800,
            }}
          >
            {user?.initials}
          </Box>
        </Box>

        <Box
          component="main"
          sx={{
            minHeight: "calc(100dvh - 58px)",
            maxWidth: "100%",
            px: { xs: 1.5, sm: 2.5, lg: 4 },
            py: { xs: 2, md: 3.5 },
            overflowX: "hidden",
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
