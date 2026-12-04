"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useBookings } from "@/components/providers/BookingsProvider";
import { useClients } from "@/components/providers/ClientsProvider";
import { useDeliveries } from "@/components/providers/DeliveriesProvider";
import { useEnquiries } from "@/components/providers/EnquiriesProvider";
import { usePayments } from "@/components/providers/PaymentsProvider";
import { useTeam } from "@/components/providers/TeamProvider";
import {
  buildBookingStatusSlices,
  buildDashboardStats,
  buildMonthlyBookings,
  buildMonthlyRevenue,
} from "@/lib/analytics";
import type { DashboardStats, MonthlyBooking, StatusSlice } from "@/types";

type RevenuePoint = { month: string; revenue: number };

interface AnalyticsContextValue {
  stats: DashboardStats;
  monthlyBookings: MonthlyBooking[];
  bookingStatusSlices: StatusSlice[];
  reportMonthlyRevenue: RevenuePoint[];
  ready: boolean;
  refresh: () => Promise<void>;
}

const AnalyticsContext = createContext<AnalyticsContextValue | undefined>(undefined);

const EMPTY_STATS: DashboardStats = {
  totalBookings: 0,
  bookingsTrend: 0,
  upcomingEvents: 0,
  totalRevenue: 0,
  revenueTrend: 0,
  pendingPayments: 0,
  pendingTrend: 0,
  activeDeliveries: 0,
  teamMembers: 0,
  newEnquiries: 0,
  totalClients: 0,
};

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const { rows: bookings, ready: bookingsReady, refresh: refreshBookings } = useBookings();
  const { rows: payments, refresh: refreshPayments } = usePayments();
  const { rows: clients, refresh: refreshClients } = useClients();
  const { rows: enquiries, ready: enquiriesReady, refresh: refreshEnquiries } = useEnquiries();
  const { rows: team, refresh: refreshTeam } = useTeam();
  const { rows: deliveries, refresh: refreshDeliveries } = useDeliveries();

  const ready = bookingsReady && enquiriesReady;

  const stats = useMemo(
    () =>
      ready
        ? buildDashboardStats({ bookings, payments, clients, enquiries, team, deliveries })
        : EMPTY_STATS,
    [bookings, clients, deliveries, enquiries, payments, ready, team],
  );

  const monthlyBookings = useMemo(
    () => (ready ? buildMonthlyBookings(bookings) : []),
    [bookings, ready],
  );

  const bookingStatusSlices = useMemo(
    () => (ready ? buildBookingStatusSlices(bookings) : []),
    [bookings, ready],
  );

  const reportMonthlyRevenue = useMemo(
    () => (ready ? buildMonthlyRevenue(bookings) : []),
    [bookings, ready],
  );

  const refresh = useCallback(async () => {
    await Promise.all([
      refreshBookings(),
      refreshPayments(),
      refreshClients(),
      refreshEnquiries(),
      refreshTeam(),
      refreshDeliveries(),
    ]);
  }, [
    refreshBookings,
    refreshClients,
    refreshDeliveries,
    refreshEnquiries,
    refreshPayments,
    refreshTeam,
  ]);

  const value = useMemo(
    () => ({
      stats,
      monthlyBookings,
      bookingStatusSlices,
      reportMonthlyRevenue,
      ready,
      refresh,
    }),
    [bookingStatusSlices, monthlyBookings, ready, refresh, reportMonthlyRevenue, stats],
  );

  return <AnalyticsContext.Provider value={value}>{children}</AnalyticsContext.Provider>;
}

export function useAnalytics() {
  const ctx = useContext(AnalyticsContext);
  if (!ctx) throw new Error("useAnalytics must be used within AnalyticsProvider");
  return ctx;
}
