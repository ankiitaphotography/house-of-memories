"use client";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { BookingStatusChart } from "@/components/dashboard/BookingStatusChart";
import { MonthlyBookingChart } from "@/components/dashboard/MonthlyBookingChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { useAnalytics } from "@/components/providers/AnalyticsProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatINR, formatINRCompact, formatLongDate, formatNumber, greetingForHour } from "@/lib/format";

export default function DashboardPage() {
  const { user } = useAuth();
  const { stats } = useAnalytics();

  return (
    <AnimatedPage>
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          flexDirection: { xs: "column", sm: "row" },
          gap: { xs: 0.75, sm: 2 },
          mb: { xs: 2.5, md: 3.5 },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontWeight: 800,
              letterSpacing: "-0.04em",
              fontSize: { xs: 22, sm: 26, md: 30 },
              lineHeight: 1.2,
            }}
          >
            {greetingForHour()}, {user?.name}!
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5, fontSize: { xs: 13, sm: 14 } }}>
            Here&apos;s what&apos;s happening with your studio today.
          </Typography>
        </Box>
        <Typography
          color="text.secondary"
          sx={{ fontWeight: 600, fontSize: { xs: 12, sm: 14 }, whiteSpace: { sm: "nowrap" } }}
        >
          {formatLongDate()}
        </Typography>
      </Box>

      <Grid container spacing={{ xs: 1.25, sm: 1.75, md: 2 }}>
        <Grid size={{ xs: 6, lg: 3 }} sx={{ minWidth: 0 }}>
          <StatCard
            label="Total Bookings"
            value={formatNumber(stats.totalBookings)}
            trend={stats.bookingsTrend}
            delay={0.04}
          />
        </Grid>
        <Grid size={{ xs: 6, lg: 3 }} sx={{ minWidth: 0 }}>
          <StatCard
            label="Upcoming Events"
            value={formatNumber(stats.upcomingEvents)}
            hint="Next 30 days"
            delay={0.08}
          />
        </Grid>
        <Grid size={{ xs: 6, lg: 3 }} sx={{ minWidth: 0 }}>
          <StatCard
            label="Total Revenue"
            value={formatINR(stats.totalRevenue)}
            compactValue={formatINRCompact(stats.totalRevenue)}
            trend={stats.revenueTrend}
            delay={0.12}
          />
        </Grid>
        <Grid size={{ xs: 6, lg: 3 }} sx={{ minWidth: 0 }}>
          <StatCard
            label="Pending Payments"
            value={formatINR(stats.pendingPayments)}
            compactValue={formatINRCompact(stats.pendingPayments)}
            trend={stats.pendingTrend}
            trendTone="warn"
            delay={0.16}
          />
        </Grid>
        <Grid size={{ xs: 6, lg: 3 }} sx={{ minWidth: 0 }}>
          <StatCard label="Active Deliveries" value={formatNumber(stats.activeDeliveries)} delay={0.2} />
        </Grid>
        <Grid size={{ xs: 6, lg: 3 }} sx={{ minWidth: 0 }}>
          <StatCard label="Team Members" value={formatNumber(stats.teamMembers)} delay={0.24} />
        </Grid>
        <Grid size={{ xs: 6, lg: 3 }} sx={{ minWidth: 0 }}>
          <StatCard label="New Enquiries" value={formatNumber(stats.newEnquiries)} delay={0.28} />
        </Grid>
        <Grid size={{ xs: 6, lg: 3 }} sx={{ minWidth: 0 }}>
          <StatCard label="Total Clients" value={formatNumber(stats.totalClients)} delay={0.32} />
        </Grid>
        <Grid size={{ xs: 12, lg: 7 }} sx={{ minWidth: 0 }}>
          <MonthlyBookingChart />
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }} sx={{ minWidth: 0 }}>
          <BookingStatusChart />
        </Grid>
      </Grid>
    </AnimatedPage>
  );
}
