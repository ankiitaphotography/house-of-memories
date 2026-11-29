"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useMemo, useState } from "react";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { useAnalytics } from "@/components/providers/AnalyticsProvider";

export function MonthlyBookingChart() {
  const { monthlyBookings } = useAnalytics();
  const [active, setActive] = useState<string | null>(null);
  const maxBookings = useMemo(
    () => Math.max(1, ...monthlyBookings.map((item) => item.bookings)),
    [monthlyBookings],
  );

  return (
    <SurfaceCard sx={{ height: "100%", minHeight: { xs: 300, sm: 360 } }}>
      <Typography sx={{ mb: 2, fontWeight: 800, fontSize: { xs: 16, md: 18 } }}>
        Monthly Booking
      </Typography>
      <Box
        sx={{
          position: "relative",
          height: { xs: 220, sm: 250, md: 270 },
          display: "flex",
          alignItems: "stretch",
          gap: { xs: 0.6, sm: 1, md: 1.25 },
          pt: 4,
        }}
      >
        {monthlyBookings.map((item) => {
          const height = Math.max(8, (item.bookings / maxBookings) * 100);
          const selected = active === item.month;
          return (
            <Box
              key={item.month}
              onMouseEnter={() => setActive(item.month)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(item.month)}
              onBlur={() => setActive(null)}
              tabIndex={0}
              sx={{
                flex: 1,
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                alignItems: "center",
                cursor: "pointer",
              }}
            >
              {selected ? (
                <Box
                  sx={{
                    position: "absolute",
                    top: 0,
                    bgcolor: "#0B1220",
                    color: "white",
                    px: 1.25,
                    py: 0.7,
                    borderRadius: 1.5,
                    zIndex: 1,
                    pointerEvents: "none",
                  }}
                >
                  <Typography sx={{ fontSize: 11, color: "#94A3B8" }}>{item.month} 2026</Typography>
                  <Typography sx={{ fontWeight: 700, fontSize: 12 }}>{item.bookings} Bookings</Typography>
                </Box>
              ) : null}
              <Box
                sx={{
                  width: "100%",
                  maxWidth: { xs: 14, sm: 18, md: 22 },
                  height: `${height}%`,
                  bgcolor: selected ? "#3B82F6" : "#5B9AFF",
                  borderRadius: "7px 7px 0 0",
                  transition: "height 400ms ease, background-color 180ms ease",
                }}
              />
              <Typography
                sx={{
                  mt: 1,
                  fontSize: { xs: 9, sm: 11, md: 12 },
                  color: "text.secondary",
                  whiteSpace: "nowrap",
                }}
              >
                {item.month}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </SurfaceCard>
  );
}
