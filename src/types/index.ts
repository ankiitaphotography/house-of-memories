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
  addons: string[];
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

export interface PackageIncludedDetail {
  label: string;
  value: string;
  icon: string;
}

export interface PackageEvent {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description: string;
  cover: string;
  headline: string;
  display_order: number;
  active: boolean;
}

export interface PackageTier {
  id: number;
  event_id: number;
  name: string;
  slug: string;
  subtitle: string;
  price: number;
  duration: string;
  features: string[];
  included: PackageIncludedDetail[];
  popular: boolean;
  display_order: number;
  active: boolean;
}

export interface PackageCompareRow {
  id: number;
  event_id: number;
  label: string;
  values: Record<string, string | boolean>;
  display_order: number;
}

export interface PackageAddon {
  id: number;
  name: string;
  icon: string;
  price_label: string;
  display_order: number;
  active: boolean;
}

export interface PackageSiteMeta {
  hero_title: string;
  hero_copy: string;
  hero_image: string;
  payment_note: string;
  delivery_photos: string;
  delivery_video: string;
  customizable_note: string;
  process_steps: { title: string; copy: string }[];
}

export interface WebsiteHomeHero {
  kicker: string;
  title: string;
  copy: string;
  points: string[];
  image: string;
  aside: string;
}

export interface WebsiteHomeService {
  title: string;
  copy: string;
  /** Thumbnail shown on the home services grid (and poster until play when `video_url` is set). */
  image: string;
  /** YouTube / Instagram URL or pasted embed iframe. When set, visitors can play video over the thumbnail. */
  video_url?: string;
  /** @deprecated Prefer `video_url` — kept when loading older saved home content. */
  video?: boolean;
}

export interface WebsiteHomeStory {
  title: string;
  copy: string;
  image: string;
}

export interface WebsiteHomeAbout {
  /** Small uppercase label above the main title (e.g. About House of Memories). */
  eyebrow: string;
  /** Large heading in the about section. */
  title: string;
  copy: string;
  button_label: string;
  button_url: string;
  image: string;
  still: string;
}

export interface WebsiteHomeContact {
  phone: string;
  email: string;
  address: string;
  ctaImage: string;
}

/** One website package tier highlighted on the marketing home page. */
export interface WebsiteHomePackageHighlight {
  tier_id: number;
}

export interface WebsiteHomePackages {
  title: string;
  subtitle: string;
  cta_label: string;
  cta_url: string;
  highlights: WebsiteHomePackageHighlight[];
}

/** Client testimonial on the marketing home “What our clients say” section. */
export interface WebsiteHomeReview {
  id: number;
  name: string;
  event: string;
  quote: string;
  rating: number;
  active?: boolean;
}

/** Marketing home banners and section images — edited from studio Website Media. */
export interface WebsiteHomeContent {
  hero: WebsiteHomeHero;
  services: WebsiteHomeService[];
  stories: WebsiteHomeStory[];
  about: WebsiteHomeAbout;
  contact: WebsiteHomeContact;
  packages: WebsiteHomePackages;
  reviews: WebsiteHomeReview[];
}

export type PortfolioPublishStatus = "Published" | "Draft";

export type PortfolioSectionType = "Event / Function" | "Portrait" | "Candid" | "Details" | "Highlights";

export interface PortfolioCategory {
  id: number;
  name: string;
  slug: string;
  cover: string;
  description: string;
  display_order: number;
}

export interface PortfolioPhoto {
  id: number;
  filename: string;
  url: string;
  size_mb: number;
  tags: string[];
  selected?: boolean;
}

export interface PortfolioSection {
  id: number;
  entry_id: number;
  name: string;
  slug: string;
  section_type: PortfolioSectionType;
  description: string;
  cover: string;
  display_order: number;
  photos: PortfolioPhoto[];
}

export interface PortfolioEntry {
  id: number;
  title: string;
  slug: string;
  category_id: number;
  category: string;
  event_date: string;
  location: string;
  cover: string;
  description: string;
  featured: boolean;
  status: PortfolioPublishStatus;
  photography_team: string;
  cinematography_team: string;
  drone: boolean;
  album_type: string;
  sections: PortfolioSection[];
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
