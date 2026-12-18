import type { FormField } from "@/components/common/FormDialog";
import type {
  BookingStatus,
  BookingType,
  DeliveryStatus,
  PackageEvent,
  PackageTier,
  PaymentStatus,
} from "@/types";

/** Fallback only — prefer live names from useCategories().names */
export const EVENT_TYPES = ["Wedding", "Pre-Wedding", "Maternity", "Birthday", "Corporate", "Baby Shoot"];

export const BOOKING_STATUSES: BookingStatus[] = [
  "Enquiry",
  "Awaiting Confirmation",
  "Confirmed",
  "In Progress",
  "Completed",
  "Cancelled",
];

export function bookingNeedsClientPayment(status: string) {
  return status === "Confirmed" || status === "In Progress" || status === "Completed";
}
export const BOOKING_ASSIGNMENT_STATUSES: BookingStatus[] = ["Confirmed", "Completed"];

export function bookingNeedsAssignments(status: string) {
  return BOOKING_ASSIGNMENT_STATUSES.includes(status as BookingStatus);
}

export function bookingNeedsDelivery(status: string) {
  return status === "Completed";
}
export const BOOKING_TYPES: BookingType[] = ["Own", "Exposing"];
export const PAYMENT_STATUSES: PaymentStatus[] = ["Paid", "Partial", "Pending", "Overdue"];
export const DELIVERY_STATUSES: DeliveryStatus[] = ["Queued", "Editing", "Review", "Delivered"];
export const TEAM_STATUSES = ["Available", "On Shoot", "On Leave"];
export const ASSIGNMENT_STATUSES = ["Scheduled", "In Progress", "Done"];
export const ENQUIRY_STATUSES = ["New", "Follow-up", "Converted", "Lost"];
export const TEAM_ROLES = ["Studio Admin", "Manager", "Photographer", "Videographer", "Editor"];
export const PORTFOLIO_CATEGORIES = [
  "Weddings",
  "Pre-Wedding",
  "Engagement",
  "Baby Shoot",
  "Birthday",
  "Corporate Events",
  "Candid Photography",
  "Cinematic Films",
  "Drone Photography",
  "Albums",
  "Maternity",
  "Family",
];
export const FEATURED_STATUSES = ["Featured", "Regular"];
export const PORTFOLIO_PUBLISH_STATUSES = ["Published", "Draft"];
export const ACTIVE_STATUSES = ["Active", "Inactive"];
export const ENQUIRY_SOURCES = ["Instagram", "Website", "Referral", "WhatsApp", "Walk-in"];

/** Website package tiers grouped by category name (e.g. Wedding → Essential / Signature). */
export function packageChoicesByCategory(events: PackageEvent[], tiers: PackageTier[]) {
  const options: Record<string, string[]> = {};
  const prices: Record<string, Record<string, string>> = {};
  for (const event of events) {
    const eventTiers = tiers
      .filter((tier) => tier.event_id === event.id && tier.active)
      .sort((a, b) => a.display_order - b.display_order);
    if (!eventTiers.length) continue;
    options[event.name] = eventTiers.map((tier) => tier.name);
    for (const tier of eventTiers) {
      prices[`${event.name}||${tier.name}`] = { amount: String(tier.price) };
    }
  }
  return { options, prices };
}

export function getBookingFields(
  teamNames: string[],
  clientNames: string[] = [],
  settings: {
    lockClient?: boolean;
    onAddClient?: (query: string) => void;
    eventTypes?: string[];
    addonNames?: string[];
    packageEvents?: PackageEvent[];
    packageTiers?: PackageTier[];
  } = {},
): FormField[] {
  const { options, prices } = packageChoicesByCategory(
    settings.packageEvents ?? [],
    settings.packageTiers ?? [],
  );
  const eventTypes = settings.eventTypes !== undefined ? settings.eventTypes : EVENT_TYPES;
  const addonNames = settings.addonNames ?? [];
  return [
    {
      name: "client_name",
      label: "Client name",
      type: "autocomplete",
      options: clientNames,
      required: true,
      disabled: settings.lockClient,
      helperText: settings.lockClient ? "Client cannot be changed on an existing booking." : undefined,
      onAdd: settings.lockClient ? undefined : settings.onAddClient,
    },
    { name: "event_type", label: "Event type", type: "select", options: eventTypes, required: true },
    { name: "event_dates", label: "Event dates", type: "dates", required: true },
    { name: "venue", label: "Venue", required: true },
    {
      name: "package_name",
      label: "Package",
      type: "select",
      required: true,
      optionsFrom: { field: "event_type", options },
      fillFields: prices,
      fillKeyFrom: "event_type",
      helperText: "Packages from Website Events for the selected category.",
    },
    { name: "amount", label: "Amount", type: "number", required: true },
    { name: "booking_type", label: "Booking type", type: "select", options: BOOKING_TYPES, required: true },
    {
      name: "referred_by",
      label: "Referred by",
      type: "select",
      options: teamNames,
      required: true,
      showWhen: { field: "booking_type", equals: "Exposing" },
    },
    { name: "status", label: "Status", type: "select", options: BOOKING_STATUSES, required: true },
    {
      name: "addons",
      label: "Add-on package",
      type: "multiselect",
      options: addonNames,
      helperText: addonNames.length
        ? "Optional — pick one or more add-ons."
        : "No active add-ons yet. Manage them under Website Events → Add-ons.",
    },
  ];
}

export const clientFields: FormField[] = [
  { name: "name", label: "Full name", required: true },
  { name: "email", label: "Email", required: true },
  { name: "phone", label: "Phone", required: true },
  { name: "venue", label: "Venue", required: true },
  { name: "events", label: "Events", type: "number" },
];

export const teamFields: FormField[] = [
  { name: "name", label: "Name", required: true },
  { name: "role", label: "Role", type: "select", options: TEAM_ROLES, required: true },
  { name: "email", label: "Email", required: true },
  { name: "phone", label: "Phone", required: true },
  { name: "per_day_charge", label: "Per day charges", type: "number", required: true },
  { name: "per_hour_charge", label: "Per hour charges", type: "number", required: true },
  { name: "status", label: "Status", type: "select", options: TEAM_STATUSES, required: true },
];

export function getAssignmentFields(teamNames: string[], eventTypes: string[]): FormField[] {
  return [
    { name: "booking_code", label: "Booking code", required: true },
    {
      name: "event_type",
      label: "Event type",
      type: "select",
      options: eventTypes,
      required: true,
    },
    { name: "event_date", label: "Event date", type: "date", required: true },
    { name: "member_name", label: "Assigned to", type: "select", options: teamNames, required: true },
    { name: "role", label: "Role", required: true },
    { name: "location", label: "Location", required: true },
    { name: "status", label: "Status", type: "select", options: ASSIGNMENT_STATUSES, required: true },
  ];
}

export const paymentFields: FormField[] = [
  { name: "client_name", label: "Client name", disabled: true },
  { name: "booking_code", label: "Booking code", disabled: true },
  { name: "amount", label: "Amount", type: "number", disabled: true },
  { name: "paid", label: "Collected", type: "number", required: true },
  { name: "due_date", label: "Due date", type: "date", required: true },
  { name: "status", label: "Status", type: "select", options: PAYMENT_STATUSES, required: true },
];

export const teamPaymentFields: FormField[] = [
  { name: "member_name", label: "Team member", disabled: true },
  { name: "booking_code", label: "Booking code", disabled: true },
  { name: "event_date", label: "Event date", type: "date", disabled: true },
  { name: "basis", label: "Pay basis", disabled: true },
  { name: "amount", label: "Amount", type: "number", disabled: true },
  { name: "paid", label: "Paid", type: "number", required: true },
  { name: "due_date", label: "Due date", type: "date", required: true },
  { name: "status", label: "Status", type: "select", options: PAYMENT_STATUSES, required: true },
];

export const deliveryFields: FormField[] = [
  { name: "booking_code", label: "Booking code", required: true },
  { name: "client_name", label: "Client name", required: true },
  { name: "items", label: "Deliverables", type: "textarea", required: true },
  { name: "editor", label: "Editor", required: true },
  { name: "due_date", label: "Due date", type: "date", required: true },
  { name: "status", label: "Status", type: "select", options: DELIVERY_STATUSES, required: true },
];

export function getPortfolioFields(categoryNames: string[]): FormField[] {
  return [
    { name: "title", label: "Client / story title", required: true },
    {
      name: "category",
      label: "Category",
      type: "select",
      options: categoryNames,
      required: true,
    },
    { name: "event_date", label: "Event date", type: "date", required: true },
    { name: "location", label: "Location", required: true },
    { name: "description", label: "Description", type: "textarea", required: true },
    { name: "featured", label: "Featured", type: "select", options: FEATURED_STATUSES, required: true },
    { name: "status", label: "Publish status", type: "select", options: PORTFOLIO_PUBLISH_STATUSES, required: true },
  ];
}

export function getPortfolioSectionFields(sectionTypes: readonly string[]): FormField[] {
  return [
    { name: "name", label: "Album / section name", required: true },
    { name: "section_type", label: "Section type", type: "select", options: [...sectionTypes], required: true },
    { name: "display_order", label: "Display order", type: "number", required: true },
    { name: "cover", label: "Cover image", type: "image" },
    { name: "description", label: "Description", type: "textarea" },
  ];
}

export const portfolioCategoryFields: FormField[] = [
  { name: "name", label: "Category name", required: true },
  { name: "description", label: "Description", type: "textarea", required: true },
  { name: "display_order", label: "Display order", type: "number", required: true },
];

export const PACKAGE_EVENT_ICONS = [
  "Favorite",
  "Diamond",
  "Park",
  "Toys",
  "Groups",
  "CardGiftcard",
  "Spa",
  "ChildCare",
  "Cake",
  "Camera",
];

export const packageEventFields: FormField[] = [
  { name: "name", label: "Category name", required: true },
  { name: "icon", label: "Icon key", type: "select", options: PACKAGE_EVENT_ICONS, required: true },
  { name: "headline", label: "Website page headline", required: true },
  { name: "description", label: "Short description", type: "textarea", required: true },
  {
    name: "cover",
    label: "Cover image",
    type: "image",
    required: true,
  },
  { name: "display_order", label: "Display order", type: "number", required: true },
  { name: "active", label: "Website packages status", type: "select", options: ACTIVE_STATUSES, required: true },
];

export const packageMetaFields: FormField[] = [
  { name: "hero_title", label: "Packages page title", required: true },
  { name: "hero_copy", label: "Packages page copy", type: "textarea", required: true },
  {
    name: "hero_image",
    label: "Packages banner image",
    type: "image",
    required: true,
  },
  { name: "payment_note", label: "Payment note", required: true },
  { name: "delivery_photos", label: "Photo delivery note", required: true },
  { name: "delivery_video", label: "Video delivery note", required: true },
  { name: "customizable_note", label: "Customizable note", required: true },
];

export const packageTierFields: FormField[] = [
  { name: "name", label: "Package name", required: true },
  { name: "subtitle", label: "Subtitle", required: true },
  { name: "price", label: "Price", type: "number", required: true },
  { name: "duration", label: "Duration", required: true },
  { name: "features", label: "Features (one per line)", type: "textarea", required: true },
  {
    name: "included",
    label: "What's included (one per line: Label | Value)",
    type: "textarea",
    helperText: "Shown under \"View what's included\". Example: Team | 1 Photographer + 1 Videographer",
  },
  { name: "popular", label: "Most popular", type: "select", options: ["Yes", "No"], required: true },
  { name: "display_order", label: "Display order", type: "number", required: true },
  { name: "active", label: "Status", type: "select", options: ACTIVE_STATUSES, required: true },
];

/** Compare-table row form — one value field per package tier (Yes/No or text). */
export function getCompareRowFields(tiers: { slug: string; name: string }[]): FormField[] {
  return [
    { name: "label", label: "Feature label", required: true },
    { name: "display_order", label: "Display order", type: "number", required: true },
    ...tiers.map((tier) => ({
      name: `value_${tier.slug}`,
      label: `${tier.name} value`,
      required: false,
    })),
  ];
}

export function compareValueToForm(value: string | boolean | undefined) {
  if (value === true) return "Yes";
  if (value === false) return "No";
  return value ?? "";
}

export function formToCompareValue(raw: string): string | boolean {
  const value = raw.trim();
  if (/^yes$/i.test(value)) return true;
  if (/^no$/i.test(value)) return false;
  return value;
}

export const packageAddonFields: FormField[] = [
  { name: "name", label: "Add-on name", required: true },
  { name: "icon", label: "Icon key", type: "select", options: ["Flight", "Camera", "Videocam", "Movie", "MenuBook", "Photo"], required: true },
  { name: "price_label", label: "Price label", required: true },
  { name: "display_order", label: "Display order", type: "number", required: true },
  { name: "active", label: "Status", type: "select", options: ACTIVE_STATUSES, required: true },
];

export function getEnquiryFields(
  teamNames: string[],
  eventTypes: string[] = EVENT_TYPES,
  packageEvents: PackageEvent[] = [],
  packageTiers: PackageTier[] = [],
): FormField[] {
  const { options, prices } = packageChoicesByCategory(packageEvents, packageTiers);
  return [
    { name: "name", label: "Client name", required: true },
    { name: "phone", label: "Phone", required: true },
    { name: "email", label: "Email", required: true },
    {
      name: "event_type",
      label: "Event type",
      type: "select",
      options: eventTypes,
      required: true,
    },
    { name: "event_dates", label: "Event dates", type: "dates", required: true },
    { name: "venue", label: "Venue", required: true },
    {
      name: "package_name",
      label: "Package",
      type: "select",
      required: true,
      optionsFrom: { field: "event_type", options },
      fillFields: prices,
      fillKeyFrom: "event_type",
      helperText: "Packages from Website Events for the selected category.",
    },
    { name: "amount", label: "Amount", type: "number", required: true },
    { name: "booking_type", label: "Booking type", type: "select", options: BOOKING_TYPES, required: true },
    {
      name: "referred_by",
      label: "Referred by",
      type: "select",
      options: teamNames,
      required: true,
      showWhen: { field: "booking_type", equals: "Exposing" },
    },
    { name: "source", label: "Source", type: "select", options: ENQUIRY_SOURCES, required: true },
    { name: "status", label: "Status", type: "select", options: ENQUIRY_STATUSES, required: true },
  ];
}

export function num(value: string, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}
