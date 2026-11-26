"use client";

import Box from "@mui/material/Box";
import { motion, useReducedMotion } from "framer-motion";

const MotionBox = motion.create(Box);

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  sx?: object;
}

export function Reveal({ children, delay = 0, y = 28, sx }: RevealProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <Box sx={sx}>{children}</Box>;
  }

  return (
    <MotionBox
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      sx={sx}
    >
      {children}
    </MotionBox>
  );
}
