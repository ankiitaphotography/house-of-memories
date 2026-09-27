"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import NorthEastRoundedIcon from "@mui/icons-material/NorthEastRounded";
import { motion } from "framer-motion";
import { SurfaceCard } from "@/components/common/SurfaceCard";

const MotionCard = motion.create(SurfaceCard);

interface StatCardProps {
  label: string;
  value: string;
  compactValue?: string;
  hint?: string;
  trend?: number;
  trendTone?: "good" | "warn";
  delay?: number;
}

export function StatCard({
  label,
  value,
  compactValue,
  hint,
  trend,
  trendTone = "good",
  delay = 0,
}: StatCardProps) {
  const trendColor = trendTone === "good" ? "#16A34A" : "#DC2626";

  return (
    <MotionCard
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3, boxShadow: "0 14px 30px rgba(15, 23, 42, 0.07)" }}
      sx={{ height: "100%", p: { xs: 1.6, sm: 2, md: 2.25 } }}
    >
      <Typography
        sx={{
          mb: { xs: 0.9, md: 1.1 },
          fontWeight: 500,
          color: "text.secondary",
          fontSize: { xs: 12, sm: 13 },
          lineHeight: 1.3,
        }}
      >
        {label}
      </Typography>
      <Box
        sx={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 0.75,
          flexWrap: "wrap",
        }}
      >
        <Typography
          sx={{
            fontWeight: 800,
            letterSpacing: "-0.04em",
            lineHeight: 1.1,
            fontSize: { xs: 18, sm: 22, md: 26 },
          }}
        >
          <Box component="span" sx={{ display: { xs: compactValue ? "none" : "inline", md: "inline" } }}>
            {value}
          </Box>
          {compactValue ? (
            <Box component="span" sx={{ display: { xs: "inline", md: "none" } }}>
              {compactValue}
            </Box>
          ) : null}
        </Typography>
        {typeof trend === "number" ? (
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              color: trendColor,
              fontWeight: 700,
              fontSize: { xs: 11, sm: 13 },
              whiteSpace: "nowrap",
            }}
          >
            <NorthEastRoundedIcon sx={{ fontSize: { xs: 13, sm: 15 }, mr: 0.2 }} />
            {trend}%
          </Box>
        ) : hint ? (
          <Typography sx={{ color: "text.secondary", fontSize: { xs: 11, sm: 12 }, whiteSpace: "nowrap" }}>
            {hint}
          </Typography>
        ) : null}
      </Box>
    </MotionCard>
  );
}
