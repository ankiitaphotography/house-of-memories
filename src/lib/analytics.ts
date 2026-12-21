import type {
  Booking,
  Client,
  DashboardStats,
  Delivery,
  Enquiry,
  MonthlyBooking,
  Payment,
  StatusSlice,
  TeamMember,
} from "@/types";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const STATUS_COLORS: Record<string, string> = {
  Confirmed: "#22C55E",
  "Awaiting Confirmation": "#F97316",
  "In Progress": "#3B82F6",
  Completed: "#F59E0B",
  Cancelled: "#EF4444",
  Enquiry: "#A78BFA",
};

const REVENUE_STATUSES = new Set(["Confirmed", "In Progress", "Completed", "Awaiting Confirmation"]);

/** Client balance is tracked for these booking statuses (see bookingNeedsClientPayment). */
const CLIENT_PAYMENT_BOOKING_STATUSES = new Set<Booking["status"]>([
  "Confirmed",
  "In Progress",
  "Completed",
]);

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function parseDate(value: string | undefined) {
  if (!value) return null;
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function percentChange(current: number, previous: number) {
  if (previous <= 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

function lastTwelveMonthKeys(now = new Date()) {
  const keys: { key: string; label: string }[] = [];
  for (let offset = 11; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    keys.push({
      key: monthKey(date),
      label: MONTH_LABELS[date.getMonth()],
    });
  }
  return keys;
}

export function buildMonthlyBookings(bookings: Booking[], now = new Date()): MonthlyBooking[] {
  const buckets = new Map<string, number>();
  for (const booking of bookings) {
    const date = parseDate(booking.created_at);
    if (!date) continue;
    const key = monthKey(date);
    buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  return lastTwelveMonthKeys(now).map(({ key, label }) => ({
    month: label,
    bookings: buckets.get(key) ?? 0,
  }));
}

export function buildMonthlyRevenue(bookings: Booking[], now = new Date()) {
  const buckets = new Map<string, number>();
  for (const booking of bookings) {
    if (!REVENUE_STATUSES.has(booking.status)) continue;
    const date = parseDate(booking.created_at);
    if (!date) continue;
    const key = monthKey(date);
    buckets.set(key, (buckets.get(key) ?? 0) + Number(booking.amount || 0));
  }
  return lastTwelveMonthKeys(now).map(({ key, label }) => ({
    month: label,
    revenue: buckets.get(key) ?? 0,
  }));
}

export function buildBookingStatusSlices(bookings: Booking[]): StatusSlice[] {
  const order = Object.keys(STATUS_COLORS) as Booking["status"][];
  const counts = new Map<Booking["status"], number>();
  for (const status of order) counts.set(status, 0);
  for (const booking of bookings) {
    counts.set(booking.status, (counts.get(booking.status) ?? 0) + 1);
  }
  const slices = order.map((name) => ({
    name,
    value: counts.get(name) ?? 0,
    color: STATUS_COLORS[name],
  }));
  if (bookings.length === 0) return slices;
  return slices.filter((slice) => slice.value > 0);
}

export function buildDashboardStats(input: {
  bookings: Booking[];
  payments: Payment[];
  clients: Client[];
  enquiries: Enquiry[];
  team: TeamMember[];
  deliveries: Delivery[];
  now?: Date;
}): DashboardStats {
  const now = input.now ?? new Date();
  const today = now.toISOString().slice(0, 10);
  const thisMonthKey = monthKey(now);
  const previous = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousMonthKey = monthKey(previous);

  const bookingsThisMonth = input.bookings.filter((booking) => {
    const date = parseDate(booking.created_at);
    return date && monthKey(date) === thisMonthKey;
  }).length;
  const bookingsPrevMonth = input.bookings.filter((booking) => {
    const date = parseDate(booking.created_at);
    return date && monthKey(date) === previousMonthKey;
  }).length;

  const revenueThisMonth = input.bookings
    .filter((booking) => {
      if (!REVENUE_STATUSES.has(booking.status)) return false;
      const date = parseDate(booking.created_at);
      return date && monthKey(date) === thisMonthKey;
    })
    .reduce((sum, booking) => sum + Number(booking.amount || 0), 0);
  const revenuePrevMonth = input.bookings
    .filter((booking) => {
      if (!REVENUE_STATUSES.has(booking.status)) return false;
      const date = parseDate(booking.created_at);
      return date && monthKey(date) === previousMonthKey;
    })
    .reduce((sum, booking) => sum + Number(booking.amount || 0), 0);

  const totalRevenue = input.bookings
    .filter((booking) => REVENUE_STATUSES.has(booking.status))
    .reduce((sum, booking) => sum + Number(booking.amount || 0), 0);

  const paymentByBookingCode = new Map<string, Payment>();
  for (const payment of input.payments) {
    if (!payment.booking_code) continue;
    paymentByBookingCode.set(payment.booking_code, payment);
  }

  const pendingPayments = input.bookings.reduce((sum, booking) => {
    if (!CLIENT_PAYMENT_BOOKING_STATUSES.has(booking.status)) return sum;
    const totalDue = Number(booking.amount || 0);
    const payment = paymentByBookingCode.get(booking.booking_code);
    const paid = payment ? Number(payment.paid || 0) : 0;
    return sum + Math.max(0, totalDue - paid);
  }, 0);

  const upcomingEvents = input.bookings.filter((booking) => {
    if (!["Confirmed", "In Progress", "Awaiting Confirmation"].includes(booking.status)) return false;
    return booking.event_dates.some((date) => date >= today);
  }).length;

  const activeDeliveries = input.deliveries.filter((delivery) => delivery.status !== "Delivered").length;
  const newEnquiries = input.enquiries.filter(
    (enquiry) => enquiry.status === "New" || enquiry.status === "Follow-up",
  ).length;

  return {
    totalBookings: input.bookings.length,
    bookingsTrend: percentChange(bookingsThisMonth, bookingsPrevMonth),
    upcomingEvents,
    totalRevenue,
    revenueTrend: percentChange(revenueThisMonth, revenuePrevMonth),
    pendingPayments,
    pendingTrend: 0,
    activeDeliveries,
    teamMembers: input.team.length,
    newEnquiries,
    totalClients: input.clients.length,
  };
}
