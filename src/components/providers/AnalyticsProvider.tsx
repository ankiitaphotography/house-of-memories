"use client";

import { createContext, useContext, useMemo } from "react";
import {
  bookingStatusSlices as slicesSeed,
  dashboardStats as statsSeed,
  monthlyBookings as monthlySeed,
  reportMonthlyRevenue as revenueSeed,
} from "@/data/dummy";
import { useDbDocument } from "@/hooks/useDbCollection";
import type { DashboardStats, MonthlyBooking, StatusSlice } from "@/types";

type RevenuePoint = { month: string; revenue: number };

interface AnalyticsContextValue {
  stats: DashboardStats;
  monthlyBookings: MonthlyBooking[];
  bookingStatusSlices: StatusSlice[];
  reportMonthlyRevenue: RevenuePoint[];
  ready: boolean;
}

const AnalyticsContext = createContext<AnalyticsContextValue | undefined>(undefined);

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const { data: stats, ready: statsReady } = useDbDocument("dashboard_stats", statsSeed);
  const { data: monthlyBookings, ready: monthlyReady } = useDbDocument("monthly_bookings", monthlySeed);
  const { data: bookingStatusSlices, ready: slicesReady } = useDbDocument(
    "booking_status_slices",
    slicesSeed,
  );
  const { data: reportMonthlyRevenue, ready: revenueReady } = useDbDocument(
    "report_monthly_revenue",
    revenueSeed,
  );

  const value = useMemo(
    () => ({
      stats,
      monthlyBookings: Array.isArray(monthlyBookings) ? monthlyBookings : monthlySeed,
      bookingStatusSlices: Array.isArray(bookingStatusSlices) ? bookingStatusSlices : slicesSeed,
      reportMonthlyRevenue: Array.isArray(reportMonthlyRevenue) ? reportMonthlyRevenue : revenueSeed,
      ready: statsReady && monthlyReady && slicesReady && revenueReady,
    }),
    [
      stats,
      monthlyBookings,
      bookingStatusSlices,
      reportMonthlyRevenue,
      statsReady,
      monthlyReady,
      slicesReady,
      revenueReady,
    ],
  );

  return <AnalyticsContext.Provider value={value}>{children}</AnalyticsContext.Provider>;
}

export function useAnalytics() {
  const ctx = useContext(AnalyticsContext);
  if (!ctx) throw new Error("useAnalytics must be used within AnalyticsProvider");
  return ctx;
}
