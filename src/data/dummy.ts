import { createDeliverySteps } from "@/data/delivery";
import type {
  Assignment,
  Booking,
  Client,
  DashboardStats,
  Delivery,
  Enquiry,
  MonthlyBooking,
  Payment,
  PortfolioItem,
  TeamPayment,
  ServicePackage,
  SessionUser,
  StatusSlice,
  TeamMember,
} from "@/types";

export const DUMMY_LOGIN = {
  email: "admin@houseofmemories.com",
  password: "Hom@2026",
};

export const dummySessionUser: SessionUser = {
  id: 1,
  name: "Admin",
  email: DUMMY_LOGIN.email,
  role: "Studio Admin",
  initials: "AD",
};

export const dashboardStats: DashboardStats = {
  totalBookings: 1244,
  bookingsTrend: 12,
  upcomingEvents: 18,
  totalRevenue: 2850000,
  revenueTrend: 10,
  pendingPayments: 485000,
  pendingTrend: 5,
  activeDeliveries: 12,
  teamMembers: 16,
  newEnquiries: 9,
  totalClients: 2455,
};

export const monthlyBookings: MonthlyBooking[] = [
  { month: "Jan", bookings: 48 },
  { month: "Feb", bookings: 62 },
  { month: "Mar", bookings: 71 },
  { month: "Apr", bookings: 84 },
  { month: "May", bookings: 79 },
  { month: "Jun", bookings: 96 },
  { month: "Jul", bookings: 108 },
  { month: "Aug", bookings: 101 },
  { month: "Sep", bookings: 118 },
  { month: "Oct", bookings: 92 },
  { month: "Nov", bookings: 126 },
  { month: "Dec", bookings: 127 },
];

export const bookingStatusSlices: StatusSlice[] = [
  { name: "Confirmed", value: 452, color: "#22C55E" },
  { name: "Awaiting Confirmation", value: 76, color: "#F97316" },
  { name: "In Progress", value: 128, color: "#3B82F6" },
  { name: "Completed", value: 388, color: "#F59E0B" },
  { name: "Cancelled", value: 82, color: "#EF4444" },
  { name: "Enquiry", value: 118, color: "#A78BFA" },
];

export const clients: Client[] = [
  { id: 1, name: "Ananya Sharma", email: "ananya.sharma@gmail.com", phone: "+91 98765 43101", venue: "The Leela Palace, Mumbai", events: 4, created_at: "2025-11-12" },
  { id: 2, name: "Rohan Mehta", email: "rohan.mehta@outlook.com", phone: "+91 98200 11822", venue: "Lonavala Hills", events: 2, created_at: "2026-01-08" },
  { id: 3, name: "Priya Nair", email: "priya.nair@yahoo.com", phone: "+91 97654 22011", venue: "Studio, Bengaluru", events: 3, created_at: "2026-02-19" },
  { id: 4, name: "Kabir Joshi", email: "kabir.joshi@gmail.com", phone: "+91 99001 33445", venue: "Fairmont, Jaipur", events: 1, created_at: "2026-03-02" },
  { id: 5, name: "Meera Kapoor", email: "meera.kapoor@gmail.com", phone: "+91 98111 66778", venue: "The Oberoi, Delhi", events: 5, created_at: "2025-09-21" },
  { id: 6, name: "Arjun Patel", email: "arjun.patel@gmail.com", phone: "+91 97250 88990", venue: "Hyatt, Ahmedabad", events: 2, created_at: "2026-04-14" },
  { id: 7, name: "Ishita Rao", email: "ishita.rao@gmail.com", phone: "+91 98450 11223", venue: "House of Memories Studio", events: 1, created_at: "2026-06-30" },
  { id: 8, name: "Vihaan Khanna", email: "vihaan.khanna@gmail.com", phone: "+91 98102 44556", venue: "Taj, Chandigarh", events: 3, created_at: "2026-07-18" },
  { id: 9, name: "Sneha Kulkarni", email: "sneha.kulkarni@gmail.com", phone: "+91 98721 11009", venue: "Marriott, Pune", events: 2, created_at: "2026-07-22" },
  { id: 10, name: "Rahul Sen", email: "rahul.sen@gmail.com", phone: "+91 98331 22018", venue: "Sundarbans Trail", events: 1, created_at: "2026-08-03" },
  { id: 11, name: "Aditi Bose", email: "aditi.bose@gmail.com", phone: "+91 98440 33027", venue: "Studio, Kolkata", events: 2, created_at: "2026-08-09" },
  { id: 12, name: "Tanya Gill", email: "tanya.gill@gmail.com", phone: "+91 98112 44036", venue: "ITC Maurya, Delhi", events: 1, created_at: "2026-08-14" },
  { id: 13, name: "Ritika Shah", email: "ritika.shah@gmail.com", phone: "+91 98253 55045", venue: "Grand Hyatt, Surat", events: 1, created_at: "2026-08-21" },
  { id: 14, name: "Harsh Vyas", email: "harsh.vyas@gmail.com", phone: "+91 99099 66054", venue: "Radisson, Indore", events: 2, created_at: "2026-08-28" },
];

export const bookings: Booking[] = [
  { id: 101, booking_code: "HOM-2401", client_id: 1, client_name: "Ananya Sharma", event_type: "Wedding", event_dates: ["2026-09-20", "2026-09-22", "2026-09-24"], venue: "The Leela Palace, Mumbai", package_name: "Signature Wedding", booking_type: "Own", referred_by: "", addons: [], status: "Confirmed", amount: 285000, created_at: "2026-06-11" },
  { id: 102, booking_code: "HOM-2402", client_id: 2, client_name: "Rohan Mehta", event_type: "Pre-Wedding", event_dates: ["2026-09-14", "2026-09-16"], venue: "Lonavala Hills", package_name: "Cinematic Couple", booking_type: "Exposing", referred_by: "Aarav Malhotra", addons: [], status: "In Progress", amount: 95000, created_at: "2026-07-02" },
  { id: 103, booking_code: "HOM-2403", client_id: 3, client_name: "Priya Nair", event_type: "Maternity", event_dates: ["2026-09-18"], venue: "Studio, Bengaluru", package_name: "Bloom Session", booking_type: "Own", referred_by: "", addons: [], status: "Confirmed", amount: 42000, created_at: "2026-08-01" },
  { id: 104, booking_code: "HOM-2404", client_id: 4, client_name: "Kabir Joshi", event_type: "Wedding", event_dates: ["2026-10-05", "2026-10-07", "2026-10-10"], venue: "Fairmont, Jaipur", package_name: "Royal Destination", booking_type: "Exposing", referred_by: "Neha Verma", addons: [], status: "Awaiting Confirmation", amount: 410000, created_at: "2026-08-19" },
  { id: 105, booking_code: "HOM-2405", client_id: 5, client_name: "Meera Kapoor", event_type: "Birthday", event_dates: ["2026-09-13"], venue: "The Oberoi, Delhi", package_name: "Celebration Mini", booking_type: "Own", referred_by: "", addons: [], status: "Completed", amount: 38000, created_at: "2026-08-28" },
  { id: 106, booking_code: "HOM-2406", client_id: 6, client_name: "Arjun Patel", event_type: "Corporate", event_dates: ["2026-09-26"], venue: "Hyatt, Ahmedabad", package_name: "Brand Day", booking_type: "Own", referred_by: "", addons: [], status: "Confirmed", amount: 120000, created_at: "2026-08-30" },
  { id: 107, booking_code: "HOM-2407", client_id: 7, client_name: "Ishita Rao", event_type: "Baby Shoot", event_dates: ["2026-10-12"], venue: "House of Memories Studio", package_name: "First Light", booking_type: "Exposing", referred_by: "Sara Khan", addons: [], status: "Confirmed", amount: 28000, created_at: "2026-09-01" },
  { id: 108, booking_code: "HOM-2408", client_id: 8, client_name: "Vihaan Khanna", event_type: "Wedding", event_dates: ["2026-11-22", "2026-11-24", "2026-11-26"], venue: "Taj, Chandigarh", package_name: "Signature Wedding", booking_type: "Own", referred_by: "", addons: [], status: "Cancelled", amount: 265000, created_at: "2026-07-16" },
  { id: 109, booking_code: "HOM-2409", client_id: 9, client_name: "Sneha Kulkarni", event_type: "Wedding", event_dates: ["2026-10-18", "2026-10-20"], venue: "Marriott, Pune", package_name: "Signature Wedding", booking_type: "Exposing", referred_by: "Ira Kapadia", addons: [], status: "Confirmed", amount: 275000, created_at: "2026-08-04" },
  { id: 110, booking_code: "HOM-2410", client_id: 10, client_name: "Rahul Sen", event_type: "Pre-Wedding", event_dates: ["2026-10-02", "2026-10-04"], venue: "Sundarbans Trail", package_name: "Cinematic Couple", booking_type: "Own", referred_by: "", addons: [], status: "In Progress", amount: 88000, created_at: "2026-08-11" },
  { id: 111, booking_code: "HOM-2411", client_id: 11, client_name: "Aditi Bose", event_type: "Maternity", event_dates: ["2026-09-29"], venue: "Studio, Kolkata", package_name: "Bloom Session", booking_type: "Exposing", referred_by: "Kiara Desai", addons: [], status: "Completed", amount: 42000, created_at: "2026-08-16" },
  { id: 112, booking_code: "HOM-2412", client_id: 12, client_name: "Tanya Gill", event_type: "Corporate", event_dates: ["2026-10-08"], venue: "ITC Maurya, Delhi", package_name: "Brand Day", booking_type: "Own", referred_by: "", addons: [], status: "Confirmed", amount: 135000, created_at: "2026-08-20" },
  { id: 113, booking_code: "HOM-2413", client_id: 13, client_name: "Ritika Shah", event_type: "Wedding", event_dates: ["2026-12-12", "2026-12-14", "2026-12-16"], venue: "Grand Hyatt, Surat", package_name: "Royal Destination", booking_type: "Exposing", referred_by: "Yash Tiwari", addons: [], status: "Enquiry", amount: 390000, created_at: "2026-08-25" },
  { id: 114, booking_code: "HOM-2414", client_id: 14, client_name: "Harsh Vyas", event_type: "Birthday", event_dates: ["2026-10-15"], venue: "Radisson, Indore", package_name: "Celebration Mini", booking_type: "Own", referred_by: "", addons: [], status: "Confirmed", amount: 36000, created_at: "2026-08-29" },
  { id: 115, booking_code: "HOM-2415", client_id: 1, client_name: "Ananya Sharma", event_type: "Baby Shoot", event_dates: ["2026-11-03"], venue: "House of Memories Studio", package_name: "First Light", booking_type: "Own", referred_by: "", addons: [], status: "Awaiting Confirmation", amount: 28000, created_at: "2026-09-02" },
  { id: 116, booking_code: "HOM-2416", client_id: 3, client_name: "Priya Nair", event_type: "Pre-Wedding", event_dates: ["2026-11-08", "2026-11-10"], venue: "Coorg Hills", package_name: "Cinematic Couple", booking_type: "Exposing", referred_by: "Devansh Iyer", addons: [], status: "In Progress", amount: 98000, created_at: "2026-09-03" },
  { id: 117, booking_code: "HOM-2417", client_id: 5, client_name: "Meera Kapoor", event_type: "Wedding", event_dates: ["2026-12-02", "2026-12-04", "2026-12-06"], venue: "Leela Palace, Delhi", package_name: "Signature Wedding", booking_type: "Own", referred_by: "", addons: [], status: "Confirmed", amount: 310000, created_at: "2026-09-04" },
  { id: 118, booking_code: "HOM-2418", client_id: 6, client_name: "Arjun Patel", event_type: "Corporate", event_dates: ["2026-10-22"], venue: "Novotel, Ahmedabad", package_name: "Brand Day", booking_type: "Exposing", referred_by: "Kabir Seth", addons: [], status: "Completed", amount: 110000, created_at: "2026-09-05" },
  { id: 119, booking_code: "HOM-2419", client_id: 8, client_name: "Vihaan Khanna", event_type: "Birthday", event_dates: ["2026-10-28"], venue: "Home, Chandigarh", package_name: "Celebration Mini", booking_type: "Own", referred_by: "", addons: [], status: "Cancelled", amount: 32000, created_at: "2026-09-06" },
  { id: 120, booking_code: "HOM-2420", client_id: 9, client_name: "Sneha Kulkarni", event_type: "Maternity", event_dates: ["2026-11-14"], venue: "Studio, Pune", package_name: "Bloom Session", booking_type: "Exposing", referred_by: "Diya Shah", addons: [], status: "Enquiry", amount: 45000, created_at: "2026-09-07" },
  { id: 121, booking_code: "HOM-2421", client_id: 2, client_name: "Rohan Mehta", event_type: "Wedding", event_dates: ["2026-12-20", "2026-12-22"], venue: "Conrad, Pune", package_name: "Royal Destination", booking_type: "Own", referred_by: "", addons: [], status: "Confirmed", amount: 425000, created_at: "2026-09-08" },
  { id: 122, booking_code: "HOM-2422", client_id: 11, client_name: "Aditi Bose", event_type: "Baby Shoot", event_dates: ["2026-11-19"], venue: "House of Memories Studio", package_name: "First Light", booking_type: "Exposing", referred_by: "Reva Menon", addons: [], status: "Completed", amount: 26000, created_at: "2026-09-09" },
];

export const servicePackages: ServicePackage[] = [
  { id: 1, name: "Signature Wedding", category: "Package", event_type: "Wedding", duration: "2 days", price: 285000, bookings: 86, active: true },
  { id: 2, name: "Royal Destination", category: "Package", event_type: "Wedding", duration: "3 days", price: 410000, bookings: 24, active: true },
  { id: 3, name: "Cinematic Couple", category: "Package", event_type: "Pre-Wedding", duration: "6 hours", price: 95000, bookings: 112, active: true },
  { id: 4, name: "Bloom Session", category: "Service", event_type: "Maternity", duration: "2 hours", price: 42000, bookings: 41, active: true },
  { id: 5, name: "First Light", category: "Service", event_type: "Baby Shoot", duration: "90 min", price: 28000, bookings: 58, active: true },
  { id: 6, name: "Brand Day", category: "Service", event_type: "Corporate", duration: "8 hours", price: 120000, bookings: 19, active: true },
  { id: 7, name: "Celebration Mini", category: "Service", event_type: "Birthday", duration: "3 hours", price: 38000, bookings: 73, active: false },
  { id: 8, name: "Heritage Wedding", category: "Package", event_type: "Wedding", duration: "2 days", price: 245000, bookings: 31, active: true },
  { id: 9, name: "Sunset Couple", category: "Service", event_type: "Pre-Wedding", duration: "4 hours", price: 72000, bookings: 47, active: true },
  { id: 10, name: "Newborn Classic", category: "Service", event_type: "Baby Shoot", duration: "2 hours", price: 32000, bookings: 22, active: true },
  { id: 11, name: "Festival Coverage", category: "Service", event_type: "Corporate", duration: "6 hours", price: 85000, bookings: 15, active: false },
  { id: 12, name: "Elite Destination", category: "Package", event_type: "Wedding", duration: "4 days", price: 520000, bookings: 9, active: true },
  { id: 13, name: "Birthday Highlights", category: "Service", event_type: "Birthday", duration: "3 hours", price: 36000, bookings: 18, active: true },
];

export const teamMembers: TeamMember[] = [
  { id: 1, name: "Neha Verma", role: "Manager", email: "neha@houseofmemories.com", phone: "+91 98100 22001", per_day_charge: 8000, per_hour_charge: 1200, assignments: 8, status: "Available" },
  { id: 2, name: "Aarav Malhotra", role: "Photographer", email: "aarav@houseofmemories.com", phone: "+91 98200 33002", per_day_charge: 15000, per_hour_charge: 2000, assignments: 11, status: "On Shoot" },
  { id: 3, name: "Sara Khan", role: "Photographer", email: "sara@houseofmemories.com", phone: "+91 98300 44003", per_day_charge: 14000, per_hour_charge: 1800, assignments: 9, status: "Available" },
  { id: 4, name: "Devansh Iyer", role: "Videographer", email: "devansh@houseofmemories.com", phone: "+91 98400 55004", per_day_charge: 16000, per_hour_charge: 2200, assignments: 7, status: "On Shoot" },
  { id: 5, name: "Kiara Desai", role: "Editor", email: "kiara@houseofmemories.com", phone: "+91 98500 66005", per_day_charge: 7000, per_hour_charge: 900, assignments: 14, status: "Available" },
  { id: 6, name: "Mohit Bansal", role: "Editor", email: "mohit@houseofmemories.com", phone: "+91 98600 77006", per_day_charge: 6500, per_hour_charge: 850, assignments: 10, status: "On Leave" },
  { id: 7, name: "Ira Kapadia", role: "Photographer", email: "ira@houseofmemories.com", phone: "+91 98700 88007", per_day_charge: 12000, per_hour_charge: 1600, assignments: 6, status: "Available" },
  { id: 8, name: "Kabir Seth", role: "Videographer", email: "kabir@houseofmemories.com", phone: "+91 98800 99008", per_day_charge: 15000, per_hour_charge: 2000, assignments: 5, status: "On Shoot" },
  { id: 9, name: "Reva Menon", role: "Editor", email: "reva@houseofmemories.com", phone: "+91 98900 11009", per_day_charge: 7500, per_hour_charge: 950, assignments: 8, status: "Available" },
  { id: 10, name: "Yash Tiwari", role: "Manager", email: "yash@houseofmemories.com", phone: "+91 98000 22010", per_day_charge: 9000, per_hour_charge: 1300, assignments: 4, status: "Available" },
  { id: 11, name: "Diya Shah", role: "Photographer", email: "diya@houseofmemories.com", phone: "+91 98110 33011", per_day_charge: 11000, per_hour_charge: 1500, assignments: 7, status: "On Leave" },
  { id: 12, name: "Neil D'Souza", role: "Videographer", email: "neil@houseofmemories.com", phone: "+91 98220 44012", per_day_charge: 14000, per_hour_charge: 1900, assignments: 3, status: "Available" },
];

export const assignments: Assignment[] = [
  { id: 1, booking_code: "HOM-2401", event_type: "Wedding", event_date: "2026-09-20", member_name: "Aarav Malhotra", role: "Lead Photographer", location: "Mumbai", status: "Scheduled" },
  { id: 2, booking_code: "HOM-2401", event_type: "Wedding", event_date: "2026-09-20", member_name: "Devansh Iyer", role: "Lead Videographer", location: "Mumbai", status: "Scheduled" },
  { id: 3, booking_code: "HOM-2402", event_type: "Pre-Wedding", event_date: "2026-09-14", member_name: "Sara Khan", role: "Photographer", location: "Lonavala", status: "In Progress" },
  { id: 4, booking_code: "HOM-2403", event_type: "Maternity", event_date: "2026-09-18", member_name: "Sara Khan", role: "Photographer", location: "Bengaluru", status: "Scheduled" },
  { id: 5, booking_code: "HOM-2405", event_type: "Birthday", event_date: "2026-09-13", member_name: "Kiara Desai", role: "Editor", location: "Remote", status: "Done" },
  { id: 6, booking_code: "HOM-2406", event_type: "Corporate", event_date: "2026-09-26", member_name: "Aarav Malhotra", role: "Photographer", location: "Ahmedabad", status: "Scheduled" },
  { id: 7, booking_code: "HOM-2409", event_type: "Wedding", event_date: "2026-10-18", member_name: "Ira Kapadia", role: "Second Photographer", location: "Pune", status: "Scheduled" },
  { id: 8, booking_code: "HOM-2410", event_type: "Pre-Wedding", event_date: "2026-10-02", member_name: "Kabir Seth", role: "Videographer", location: "Kolkata", status: "In Progress" },
  { id: 9, booking_code: "HOM-2412", event_type: "Corporate", event_date: "2026-10-08", member_name: "Neil D'Souza", role: "Videographer", location: "Delhi", status: "Scheduled" },
  { id: 10, booking_code: "HOM-2414", event_type: "Birthday", event_date: "2026-10-15", member_name: "Diya Shah", role: "Photographer", location: "Indore", status: "Scheduled" },
  { id: 11, booking_code: "HOM-2416", event_type: "Pre-Wedding", event_date: "2026-11-08", member_name: "Sara Khan", role: "Photographer", location: "Coorg", status: "Scheduled" },
  { id: 12, booking_code: "HOM-2417", event_type: "Wedding", event_date: "2026-12-02", member_name: "Aarav Malhotra", role: "Lead Photographer", location: "Delhi", status: "Scheduled" },
  { id: 13, booking_code: "HOM-2405", event_type: "Birthday", event_date: "2026-09-13", member_name: "Aarav Malhotra", role: "Photographer", location: "Delhi", status: "Done" },
  { id: 14, booking_code: "HOM-2411", event_type: "Maternity", event_date: "2026-09-29", member_name: "Sara Khan", role: "Photographer", location: "Kolkata", status: "Done" },
  { id: 15, booking_code: "HOM-2411", event_type: "Maternity", event_date: "2026-09-29", member_name: "Reva Menon", role: "Editor", location: "Remote", status: "Done" },
  { id: 16, booking_code: "HOM-2418", event_type: "Corporate", event_date: "2026-10-22", member_name: "Kabir Seth", role: "Videographer", location: "Ahmedabad", status: "Done" },
  { id: 17, booking_code: "HOM-2418", event_type: "Corporate", event_date: "2026-10-22", member_name: "Aarav Malhotra", role: "Photographer", location: "Ahmedabad", status: "Done" },
  { id: 18, booking_code: "HOM-2422", event_type: "Baby Shoot", event_date: "2026-11-19", member_name: "Reva Menon", role: "Editor", location: "Remote", status: "Scheduled" },
  { id: 19, booking_code: "HOM-2422", event_type: "Baby Shoot", event_date: "2026-11-19", member_name: "Diya Shah", role: "Photographer", location: "Kolkata", status: "Scheduled" },
];

export const payments: Payment[] = [
  { id: 1, invoice_no: "INV-1182", client_name: "Ananya Sharma", booking_code: "HOM-2401", amount: 285000, paid: 150000, status: "Partial", due_date: "2026-09-18", history: [{ id: 1, previous_paid: 0, new_paid: 150000, created_at: "2026-08-20T10:15:00.000Z" }] },
  { id: 2, invoice_no: "INV-1183", client_name: "Rohan Mehta", booking_code: "HOM-2402", amount: 95000, paid: 95000, status: "Paid", due_date: "2026-09-10", history: [{ id: 1, previous_paid: 0, new_paid: 95000, created_at: "2026-09-02T09:40:00.000Z" }] },
  { id: 3, invoice_no: "INV-1184", client_name: "Priya Nair", booking_code: "HOM-2403", amount: 42000, paid: 20000, status: "Partial", due_date: "2026-09-16", history: [{ id: 1, previous_paid: 0, new_paid: 20000, created_at: "2026-09-04T14:05:00.000Z" }] },
  { id: 5, invoice_no: "INV-1186", client_name: "Meera Kapoor", booking_code: "HOM-2405", amount: 38000, paid: 38000, status: "Paid", due_date: "2026-09-12", history: [{ id: 1, previous_paid: 0, new_paid: 38000, created_at: "2026-09-12T11:20:00.000Z" }] },
  { id: 6, invoice_no: "INV-1187", client_name: "Arjun Patel", booking_code: "HOM-2406", amount: 120000, paid: 0, status: "Overdue", due_date: "2026-09-08", history: [] },
  { id: 7, invoice_no: "INV-1188", client_name: "Sneha Kulkarni", booking_code: "HOM-2409", amount: 275000, paid: 100000, status: "Partial", due_date: "2026-10-10", history: [{ id: 1, previous_paid: 0, new_paid: 100000, created_at: "2026-09-01T16:30:00.000Z" }] },
  { id: 8, invoice_no: "INV-1189", client_name: "Rahul Sen", booking_code: "HOM-2410", amount: 88000, paid: 88000, status: "Paid", due_date: "2026-09-28", history: [{ id: 1, previous_paid: 0, new_paid: 88000, created_at: "2026-09-08T12:00:00.000Z" }] },
  { id: 9, invoice_no: "INV-1190", client_name: "Aditi Bose", booking_code: "HOM-2411", amount: 42000, paid: 0, status: "Pending", due_date: "2026-09-25", history: [] },
  { id: 10, invoice_no: "INV-1191", client_name: "Tanya Gill", booking_code: "HOM-2412", amount: 135000, paid: 50000, status: "Partial", due_date: "2026-10-05", history: [{ id: 1, previous_paid: 0, new_paid: 50000, created_at: "2026-09-06T18:45:00.000Z" }] },
  { id: 12, invoice_no: "INV-1193", client_name: "Harsh Vyas", booking_code: "HOM-2414", amount: 36000, paid: 36000, status: "Paid", due_date: "2026-10-12", history: [{ id: 1, previous_paid: 0, new_paid: 36000, created_at: "2026-09-09T10:10:00.000Z" }] },
];

export const teamPayments: TeamPayment[] = [
  { id: 1, payout_no: "PAY-501", member_name: "Aarav Malhotra", booking_code: "HOM-2401", event_date: "2026-09-20", basis: "Per day", amount: 15000, paid: 0, status: "Pending", due_date: "2026-09-25", history: [] },
  { id: 2, payout_no: "PAY-502", member_name: "Devansh Iyer", booking_code: "HOM-2401", event_date: "2026-09-20", basis: "Per day", amount: 16000, paid: 8000, status: "Partial", due_date: "2026-09-25", history: [{ id: 1, previous_paid: 0, new_paid: 8000, created_at: "2026-09-08T11:00:00.000Z" }] },
  { id: 3, payout_no: "PAY-503", member_name: "Sara Khan", booking_code: "HOM-2403", event_date: "2026-09-18", basis: "Per hour", amount: 3600, paid: 3600, status: "Paid", due_date: "2026-09-22", history: [{ id: 1, previous_paid: 0, new_paid: 3600, created_at: "2026-09-10T15:20:00.000Z" }] },
  { id: 4, payout_no: "PAY-504", member_name: "Kiara Desai", booking_code: "HOM-2405", event_date: "2026-09-13", basis: "Per hour", amount: 2700, paid: 2700, status: "Paid", due_date: "2026-09-16", history: [{ id: 1, previous_paid: 0, new_paid: 2700, created_at: "2026-09-13T17:40:00.000Z" }] },
  { id: 5, payout_no: "PAY-505", member_name: "Aarav Malhotra", booking_code: "HOM-2406", event_date: "2026-09-26", basis: "Per hour", amount: 16000, paid: 0, status: "Pending", due_date: "2026-10-01", history: [] },
  { id: 6, payout_no: "PAY-506", member_name: "Ira Kapadia", booking_code: "HOM-2409", event_date: "2026-10-18", basis: "Per day", amount: 12000, paid: 0, status: "Pending", due_date: "2026-10-22", history: [] },
  { id: 7, payout_no: "PAY-507", member_name: "Kabir Seth", booking_code: "HOM-2410", event_date: "2026-10-02", basis: "Per day", amount: 15000, paid: 7500, status: "Partial", due_date: "2026-10-08", history: [{ id: 1, previous_paid: 0, new_paid: 7500, created_at: "2026-09-11T09:15:00.000Z" }] },
  { id: 8, payout_no: "PAY-508", member_name: "Neil D'Souza", booking_code: "HOM-2412", event_date: "2026-10-08", basis: "Per hour", amount: 15200, paid: 0, status: "Overdue", due_date: "2026-10-06", history: [] },
];

export const deliveries: Delivery[] = [
  { id: 6, booking_code: "HOM-2405", client_name: "Meera Kapoor", items: "12/12 steps done", editor: "Reva Menon", due_date: "2026-09-24", status: "Delivered", steps: createDeliverySteps(12) },
  { id: 9, booking_code: "HOM-2411", client_name: "Aditi Bose", items: "6/12 steps done", editor: "Reva Menon", due_date: "2026-10-01", status: "Review", steps: createDeliverySteps(6) },
  { id: 11, booking_code: "HOM-2418", client_name: "Arjun Patel", items: "12/12 steps done", editor: "Mohit Bansal", due_date: "2026-10-08", status: "Delivered", steps: createDeliverySteps(12) },
  { id: 12, booking_code: "HOM-2422", client_name: "Aditi Bose", items: "0/12 steps done", editor: "Reva Menon", due_date: "2026-11-25", status: "Queued", steps: createDeliverySteps(0) },
];

export const portfolioItems: PortfolioItem[] = [
  { id: 1, title: "Ananya & Kunal", category: "Wedding", cover: "linear-gradient(135deg, #1C2740, #5B9AFF)", shots: 620, featured: true },
  { id: 2, title: "Jaipur Blues", category: "Destination", cover: "linear-gradient(135deg, #7C3AED, #F59E0B)", shots: 410, featured: true },
  { id: 3, title: "First Light", category: "Baby", cover: "linear-gradient(135deg, #F59E0B, #FDE68A)", shots: 86, featured: false },
  { id: 4, title: "Bloom", category: "Maternity", cover: "linear-gradient(135deg, #EC4899, #F9A8D4)", shots: 74, featured: true },
  { id: 5, title: "City Vows", category: "Wedding", cover: "linear-gradient(135deg, #0B1220, #64748B)", shots: 540, featured: false },
  { id: 6, title: "Golden Hour", category: "Couple", cover: "linear-gradient(135deg, #F97316, #FDE68A)", shots: 128, featured: true },
];

export const enquiries: Enquiry[] = [
  { id: 1, name: "Ritika Shah", email: "ritika.shah@gmail.com", phone: "+91 98253 55045", event_type: "Wedding", event_dates: ["2026-12-12", "2026-12-14", "2026-12-16"], venue: "Grand Hyatt, Surat", package_name: "Royal Destination", amount: 390000, booking_type: "Exposing", referred_by: "Yash Tiwari", source: "Instagram", status: "New" },
  { id: 2, name: "Harsh Vyas", email: "harsh.vyas@gmail.com", phone: "+91 99099 66054", event_type: "Pre-Wedding", event_dates: ["2026-10-08", "2026-10-10"], venue: "Sundarbans Trail", package_name: "Cinematic Couple", amount: 88000, booking_type: "Own", referred_by: "", source: "Website", status: "Follow-up" },
  { id: 3, name: "Nisha Menon", email: "nisha.menon@gmail.com", phone: "+91 98120 11001", event_type: "Maternity", event_dates: ["2026-10-21"], venue: "Studio, Kochi", package_name: "Bloom Session", amount: 42000, booking_type: "Own", referred_by: "", source: "Referral", status: "Converted" },
  { id: 4, name: "Yash Agarwal", email: "yash.agarwal@gmail.com", phone: "+91 98230 22002", event_type: "Corporate", event_dates: ["2026-11-03"], venue: "Hyatt, Ahmedabad", package_name: "Brand Day", amount: 120000, booking_type: "Exposing", referred_by: "Neha Verma", source: "WhatsApp", status: "New" },
  { id: 5, name: "Pooja Bhatt", email: "pooja.bhatt@gmail.com", phone: "+91 98340 33003", event_type: "Birthday", event_dates: ["2026-09-28"], venue: "The Oberoi, Delhi", package_name: "Celebration Mini", amount: 38000, booking_type: "Own", referred_by: "", source: "Walk-in", status: "Lost" },
  { id: 6, name: "Karan Malhotra", email: "karan.malhotra@gmail.com", phone: "+91 98450 44004", event_type: "Wedding", event_dates: ["2027-01-18", "2027-01-20"], venue: "Taj, Chandigarh", package_name: "Signature Wedding", amount: 265000, booking_type: "Own", referred_by: "", source: "Instagram", status: "New" },
  { id: 7, name: "Simran Kaur", email: "simran.kaur@gmail.com", phone: "+91 98560 55005", event_type: "Pre-Wedding", event_dates: ["2026-11-16", "2026-11-18"], venue: "Coorg Hills", package_name: "Cinematic Couple", amount: 98000, booking_type: "Exposing", referred_by: "Aarav Malhotra", source: "Website", status: "Follow-up" },
  { id: 8, name: "Ayaan Qureshi", email: "ayaan.qureshi@gmail.com", phone: "+91 98670 66006", event_type: "Corporate", event_dates: ["2026-11-27"], venue: "ITC Maurya, Delhi", package_name: "Brand Day", amount: 135000, booking_type: "Own", referred_by: "", source: "Referral", status: "New" },
  { id: 9, name: "Naina Reddy", email: "naina.reddy@gmail.com", phone: "+91 98780 77007", event_type: "Maternity", event_dates: ["2026-12-04"], venue: "Studio, Hyderabad", package_name: "Bloom Session", amount: 45000, booking_type: "Exposing", referred_by: "Sara Khan", source: "WhatsApp", status: "Converted" },
  { id: 10, name: "Dev Kapoor", email: "dev.kapoor@gmail.com", phone: "+91 98890 88008", event_type: "Birthday", event_dates: ["2026-10-30"], venue: "Home, Chandigarh", package_name: "Celebration Mini", amount: 32000, booking_type: "Own", referred_by: "", source: "Walk-in", status: "Follow-up" },
  { id: 11, name: "Mira Joshi", email: "mira.joshi@gmail.com", phone: "+91 98901 99009", event_type: "Baby Shoot", event_dates: ["2026-11-11"], venue: "House of Memories Studio", package_name: "First Light", amount: 28000, booking_type: "Own", referred_by: "", source: "Instagram", status: "New" },
  { id: 12, name: "Farhan Ali", email: "farhan.ali@gmail.com", phone: "+91 98012 10010", event_type: "Wedding", event_dates: ["2027-02-14", "2027-02-16", "2027-02-18"], venue: "Marriott, Pune", package_name: "Signature Wedding", amount: 275000, booking_type: "Exposing", referred_by: "Ira Kapadia", source: "Website", status: "Lost" },
];

export const reportMonthlyRevenue = [
  { month: "Jan", revenue: 1680000 },
  { month: "Feb", revenue: 1920000 },
  { month: "Mar", revenue: 2100000 },
  { month: "Apr", revenue: 2050000 },
  { month: "May", revenue: 2380000 },
  { month: "Jun", revenue: 2510000 },
  { month: "Jul", revenue: 2740000 },
  { month: "Aug", revenue: 2460000 },
  { month: "Sep", revenue: 2850000 },
];
