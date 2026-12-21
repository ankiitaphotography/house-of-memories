"use client";

import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { PageHeader } from "@/components/common/PageHeader";
import { BookingStatusChart } from "@/components/dashboard/BookingStatusChart";
import { MonthlyBookingChart } from "@/components/dashboard/MonthlyBookingChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { useAnalytics } from "@/components/providers/AnalyticsProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { formatINR, formatINRCompact, formatLongDate, formatNumber, greetingForHour } from "@/lib/format";

export default function DashboardPage() {
  const { user } = useAuth();
  const { notify } = useFeedback();
  const { stats, refresh } = useAnalytics();

  return (
    <AnimatedPage>
      <PageHeader
        title={`${greetingForHour()}, ${user?.name}!`}
        subtitle={"Here's what's happening with your studio today."}
        onRefresh={async () => {
          await refresh();
          notify("Dashboard refreshed.");
        }}
        action={
          <Typography color="text.secondary" sx={{ fontWeight: 600, fontSize: { xs: 12, sm: 14 }, whiteSpace: "nowrap" }}>
            {formatLongDate()}
          </Typography>
        }
      />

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
            hint="Confirmed / in progress / completed"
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
