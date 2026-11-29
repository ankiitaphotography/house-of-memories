"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { useAnalytics } from "@/components/providers/AnalyticsProvider";
import { formatNumber } from "@/lib/format";

export function BookingStatusChart() {
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down("sm"));
  const pieSize = compact ? 180 : 220;
  const inner = compact ? 56 : 68;
  const outer = compact ? 80 : 96;
  const { stats, bookingStatusSlices } = useAnalytics();

  return (
    <SurfaceCard sx={{ height: "100%", minHeight: { xs: 300, sm: 360 } }}>
      <Typography sx={{ mb: 2, fontWeight: 800, fontSize: { xs: 16, md: 18 } }}>
        Booking Status
      </Typography>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={{ xs: 1.5, sm: 2 }}
        sx={{ alignItems: "center", justifyContent: "space-between", minWidth: 0 }}
      >
        <Box sx={{ width: pieSize, height: pieSize, position: "relative", flexShrink: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={bookingStatusSlices}
                dataKey="value"
                nameKey="name"
                innerRadius={inner}
                outerRadius={outer}
                paddingAngle={3}
                stroke="none"
              >
                {bookingStatusSlices.map((slice) => (
                  <Cell key={slice.name} fill={slice.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
              textAlign: "center",
            }}
          >
            <Box>
              <Typography sx={{ fontWeight: 800, letterSpacing: "-0.04em", fontSize: { xs: 20, sm: 24 } }}>
                {formatNumber(stats.totalBookings)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Total
              </Typography>
            </Box>
          </Box>
        </Box>

        <Stack spacing={1} sx={{ width: "100%", maxWidth: { sm: 220 } }}>
          {bookingStatusSlices.map((slice) => (
            <Stack key={slice.name} direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", minWidth: 0 }}>
                <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: slice.color, flexShrink: 0 }} />
                <Typography noWrap sx={{ fontSize: 13, color: "text.secondary" }}>
                  {slice.name}
                </Typography>
              </Stack>
              <Typography sx={{ fontWeight: 700, fontSize: 13, pl: 1 }}>
                {slice.value}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Stack>
    </SurfaceCard>
  );
}
