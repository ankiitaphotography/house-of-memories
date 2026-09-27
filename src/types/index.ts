export type BookingStatus =
  | "Confirmed"
  | "Awaiting Confirmation"
  | "In Progress"
  | "Completed"
  | "Cancelled"
  | "Enquiry";

export type BookingType = "Own" | "Exposing";

export type PaymentStatus = "Paid" | "Partial" | "Pending" | "Overdue";

export type DeliveryStatus = "Queued" | "Editing" | "Review" | "Delivered";

export type DeliveryStepStatus = "Pending" | "In Progress" | "Completed" | "Skip";

export type DeliveryReceiptStatus = "Pending" | "Received" | "Skip";

export type UserRole = "Studio Admin" | "Manager" | "Photographer" | "Videographer" | "Editor";

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
}

export interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  venue: string;
  events: number;
  created_at: string;
}

export interface Booking {
  id: number;
  booking_code: string;
  client_id: number;
  client_name: string;
  event_type: string;
  event_dates: string[];
  venue: string;
  package_name: string;
  booking_type: BookingType;
  referred_by: string;
  status: BookingStatus;
  amount: number;
  created_at: string;
}

export interface ServicePackage {
  id: number;
  name: string;
  category: "Service" | "Package";
  event_type: string;
  duration: string;
  price: number;
  bookings: number;
  active: boolean;
}

export interface TeamMember {
  id: number;
  name: string;
  role: UserRole;
  email: string;
  phone: string;
  per_day_charge: number;
  per_hour_charge: number;
  assignments: number;
  status: "Available" | "On Shoot" | "On Leave";
}

export interface Assignment {
  id: number;
  booking_code: string;
  event_type: string;
  event_date: string;
  member_name: string;
  role: string;
  location: string;
  status: "Scheduled" | "In Progress" | "Done";
}

export interface PaymentHistoryEntry {
  id: number;
  previous_paid: number;
  new_paid: number;
  created_at: string;
}

export interface Payment {
  id: number;
  invoice_no: string;
  client_name: string;
  booking_code: string;
  amount: number;
  paid: number;
  status: PaymentStatus;
  due_date: string;
  history: PaymentHistoryEntry[];
}

export interface TeamPayment {
  id: number;
  payout_no: string;
  member_name: string;
  booking_code: string;
  event_date: string;
  basis: "Per day" | "Per hour";
  amount: number;
  paid: number;
  status: PaymentStatus;
  due_date: string;
  history: PaymentHistoryEntry[];
}

export interface DeliveryReceipt {
  assignment_id: number;
  status: DeliveryReceiptStatus;
}

export interface DeliveryStep {
  id: string;
  status: DeliveryStepStatus;
  receipts?: DeliveryReceipt[];
}

export interface Delivery {
  id: number;
  booking_code: string;
  client_name: string;
  items: string;
  editor: string;
  due_date: string;
  status: DeliveryStatus;
  steps: DeliveryStep[];
}

export interface PortfolioItem {
  id: number;
  title: string;
  category: string;
  cover: string;
  shots: number;
  featured: boolean;
}

export interface Enquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  event_type: string;
  event_dates: string[];
  venue: string;
  package_name: string;
  amount: number;
  booking_type: BookingType;
  referred_by: string;
  source: string;
  status: "New" | "Follow-up" | "Converted" | "Lost";
}

export interface MonthlyBooking {
  month: string;
  bookings: number;
}

export interface StatusSlice {
  name: BookingStatus;
  value: number;
  color: string;
}

export interface DashboardStats {
  totalBookings: number;
  bookingsTrend: number;
  upcomingEvents: number;
  totalRevenue: number;
  revenueTrend: number;
  pendingPayments: number;
  pendingTrend: number;
  activeDeliveries: number;
  teamMembers: number;
  newEnquiries: number;
  totalClients: number;
}

export interface Column<T> {
  id: string;
  label: string;
  align?: "left" | "right" | "center";
  width?: number | string;
  render?: (row: T) => import("react").ReactNode;
}
