"use client";

import KeyboardArrowUpRoundedIcon from "@mui/icons-material/KeyboardArrowUpRounded";
import Fab from "@mui/material/Fab";
import Zoom from "@mui/material/Zoom";
import { useEffect, useState } from "react";

const ink = "#141414";

export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <Zoom in={visible}>
      <Fab
        size="medium"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        sx={{
          position: "fixed",
          right: { xs: 16, md: 28 },
          bottom: { xs: 20, md: 28 },
          zIndex: 40,
          bgcolor: ink,
          color: "#fff",
          boxShadow: "0 12px 28px rgba(20,20,20,0.22)",
          "&:hover": { bgcolor: "#000" },
        }}
      >
        <KeyboardArrowUpRoundedIcon />
      </Fab>
    </Zoom>
  );
}
