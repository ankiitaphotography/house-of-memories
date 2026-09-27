"use client";

import Box from "@mui/material/Box";
import { motion } from "framer-motion";

const MotionBox = motion.create(Box);

export function AnimatedPage({ children }: { children: React.ReactNode }) {
  return (
    <MotionBox
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      sx={{ width: "100%" }}
    >
      {children}
    </MotionBox>
  );
}
