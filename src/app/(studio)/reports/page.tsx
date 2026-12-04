"use client";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { PageHeader } from "@/components/common/PageHeader";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { BookingStatusChart } from "@/components/dashboard/BookingStatusChart";
import { useAnalytics } from "@/components/providers/AnalyticsProvider";
import { formatINR } from "@/lib/format";

export default function ReportsPage() {
  const { reportMonthlyRevenue, refresh } = useAnalytics();

  return (
    <AnimatedPage>
      <PageHeader
        title="Reports"
        subtitle="Calculated from live bookings and payments."
        onRefresh={refresh}
      />
      <Grid container spacing={{ xs: 1.5, md: 2.2 }}>
        <Grid size={{ xs: 12, lg: 7 }} sx={{ minWidth: 0 }}>
          <SurfaceCard sx={{ minHeight: { xs: 300, md: 360 } }}>
            <Typography variant="h6" sx={{ mb: 2.5, fontWeight: 800 }}>
              Monthly Revenue
            </Typography>
            <Box sx={{ height: { xs: 220, md: 280 }, width: "100%", minWidth: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={reportMonthlyRevenue} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5B9AFF" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#5B9AFF" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#EEF0F5" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#9CA3AF", fontSize: 12 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#9CA3AF", fontSize: 12 }}
                    tickFormatter={(value: number) =>
                      value >= 100000
                        ? `${Math.round(value / 100000)}L`
                        : value >= 1000
                          ? `${Math.round(value / 1000)}k`
                          : String(value)
                    }
                  />
                  <Tooltip formatter={(value) => formatINR(Number(value))} />
                  <Area type="monotone" dataKey="revenue" stroke="#5B9AFF" fill="url(#revenueFill)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </SurfaceCard>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }} sx={{ minWidth: 0 }}>
          <BookingStatusChart />
        </Grid>
      </Grid>
    </AnimatedPage>
  );
}
