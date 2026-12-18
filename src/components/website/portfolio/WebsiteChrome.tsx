"use client";

import Box from "@mui/material/Box";
import { motion } from "framer-motion";
import { WebsiteFooter } from "@/components/website/WebsiteFooter";
import { WebsiteHeader } from "@/components/website/WebsiteHeader";

export const cream = "#F6F1E8";
export const ink = "#141414";
export const serif = "var(--font-serif), Georgia, serif";

export function WebsiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ bgcolor: cream, color: ink, minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <WebsiteHeader />
      <Box
        component={motion.div}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        sx={{ flex: 1 }}
        onDragStart={(event) => {
          if ((event.target as HTMLElement).tagName === "IMG") event.preventDefault();
        }}
      >
        {children}
      </Box>
      <WebsiteFooter />
    </Box>
  );
}
