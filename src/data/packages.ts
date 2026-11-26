import type {
  PackageAddon,
  PackageCompareRow,
  PackageEvent,
  PackageSiteMeta,
  PackageTier,
} from "@/types";

const img = (id: string, w = 1400) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const packageSiteMeta: PackageSiteMeta = {
  hero_title: "Capture Your Special Moments",
  hero_copy: "Photography and videography packages crafted for every celebration — choose an event to explore plans.",
  hero_image: img("photo-1519741497674-611481863552"),
  payment_note: "Flexible payments · 65% advance",
  delivery_photos: "Photos in 3–4 weeks",
  delivery_video: "Film in 5–6 weeks",
  customizable_note: "Every package can be tailored",
  process_steps: [
    { title: "Enquire", copy: "Share your date, venue, and the feeling you want to keep." },
    { title: "Plan", copy: "We shape coverage, team size, and deliverables together." },
    { title: "Shoot", copy: "Calm, cinematic coverage on the day — stills and film." },
    { title: "Deliver", copy: "Edited galleries, albums, and films arrive on schedule." },
  ],
};

export const packageEvents: PackageEvent[] = [
  {
    id: 1,
    name: "Wedding",
    slug: "wedding",
    icon: "Favorite",
    description: "Full wedding day stills and films with family rituals.",
    cover: img("photo-1519741497674-611481863552"),
    headline: "Wedding Photography & Videography",
    display_order: 1,
    active: true,
  },
  {
    id: 2,
    name: "Engagement",
    slug: "engagement",
    icon: "Diamond",
    description: "Intimate ring ceremonies and family celebrations.",
    cover: img("photo-1529634597503-139d3726fed5"),
    headline: "Engagement Photography Packages",
    display_order: 2,
    active: true,
  },
  {
    id: 3,
    name: "Pre-Wedding",
    slug: "pre-wedding",
    icon: "Park",
    description: "Couple sessions before the big day, often at golden hour.",
    cover: img("photo-1522673607200-164d1b6ce486"),
    headline: "Pre-Wedding Couple Packages",
    display_order: 3,
    active: true,
  },
  {
    id: 4,
    name: "Baby Shoot",
    slug: "baby-shoot",
    icon: "Toys",
    description: "Soft newborn and baby portraits in studio or at home.",
    cover: img("photo-1515488042361-ee00e0ddd4e4"),
    headline: "Baby Shoot Packages",
    display_order: 4,
    active: true,
  },
  {
    id: 5,
    name: "Corporate",
    slug: "corporate",
    icon: "Groups",
    description: "Brand days, conferences, and company celebrations.",
    cover: img("photo-1540575467063-178a50c2df87"),
    headline: "Corporate Event Packages",
    display_order: 5,
    active: true,
  },
  {
    id: 6,
    name: "Family Shoot",
    slug: "family-shoot",
    icon: "Groups",
    description: "Everyone in one frame — portraits that feel like home.",
    cover: img("photo-1609220136736-443140cffec6"),
    headline: "Family Photography Packages",
    display_order: 6,
    active: true,
  },
  {
    id: 7,
    name: "Pre-Birthday",
    slug: "pre-birthday",
    icon: "CardGiftcard",
    description: "Milestone setups before the party begins.",
    cover: img("photo-1530103862676-de8c9debad1d"),
    headline: "Pre-Birthday Packages",
    display_order: 7,
    active: true,
  },
  {
    id: 8,
    name: "Maternity",
    slug: "maternity",
    icon: "Spa",
    description: "Soft light sessions before a new name arrives.",
    cover: img("photo-1544126592-807ade215a0b"),
    headline: "Maternity Packages",
    display_order: 8,
    active: true,
  },
  {
    id: 9,
    name: "Baby Shower",
    slug: "baby-shower",
    icon: "ChildCare",
    description: "Celebrations and candid frames for the shower day.",
    cover: img("photo-1519689680058-324335c77eba", 1200),
    headline: "Baby Shower Packages",
    display_order: 9,
    active: true,
  },
];

function weddingIncluded(tier: "essential" | "signature" | "luxury"): PackageTier["included"] {
  if (tier === "essential") {
    return [
      { label: "Team", value: "1 Photographer + 1 Videographer", icon: "Groups" },
      { label: "Photo Coverage", value: "All Raw Images + 30 Edited", icon: "Camera" },
      { label: "Video Coverage", value: "Traditional Video Highlights", icon: "Movie" },
      { label: "Deliverables", value: "Standard Album", icon: "MenuBook" },
      { label: "Coverage Duration", value: "2 Days", icon: "Schedule" },
    ];
  }
  if (tier === "signature") {
    return [
      { label: "Team", value: "1 Photographer + 1 Videographer", icon: "Groups" },
      { label: "Photo Coverage", value: "All Raw Images + 100 Edited", icon: "Camera" },
      { label: "Video Coverage", value: "Cinematic Highlight 3–5 min", icon: "Movie" },
      { label: "Deliverables", value: "Premium Album + Mini Album", icon: "MenuBook" },
      { label: "Wedding Film", value: "Pendrive Full Video", icon: "Usb" },
      { label: "Coverage Duration", value: "2 Days", icon: "Schedule" },
    ];
  }
  return [
    { label: "Team", value: "2 Photographers + 2 Videographers", icon: "Groups" },
    { label: "Photo Coverage", value: "All Raw + 200 Edited Photos", icon: "Camera" },
    { label: "Video Coverage", value: "Cinematic Film 5–8 min + Reels", icon: "Movie" },
    { label: "Deliverables", value: "Luxury Album + Mini + Box", icon: "MenuBook" },
    { label: "Wedding Film", value: "Full Ceremony + Highlight Film", icon: "Usb" },
    { label: "Coverage Duration", value: "2 Days", icon: "Schedule" },
  ];
}

export const packageTiers: PackageTier[] = [
  {
    id: 1,
    event_id: 1,
    name: "Essential",
    slug: "essential",
    subtitle: "Traditional Coverage",
    price: 65000,
    duration: "2 Days",
    features: [
      "1 Traditional Photographer",
      "1 Videographer",
      "All Raw Images",
      "30 Edited Photos",
      "Standard Album",
    ],
    included: weddingIncluded("essential"),
    popular: false,
    display_order: 1,
    active: true,
  },
  {
    id: 2,
    event_id: 1,
    name: "Signature",
    slug: "signature",
    subtitle: "Traditional + Candid",
    price: 85000,
    duration: "2 Days",
    features: [
      "1 Photographer + 1 Videographer",
      "All Raw Images",
      "100 Edited Photos",
      "Cinematic Highlight 3–5 min",
      "Premium Album + Mini Album",
    ],
    included: weddingIncluded("signature"),
    popular: true,
    display_order: 2,
    active: true,
  },
  {
    id: 3,
    event_id: 1,
    name: "Luxury",
    slug: "luxury",
    subtitle: "Cinematic Wedding",
    price: 130000,
    duration: "2 Days",
    features: [
      "2 Photographers + 2 Videographers",
      "All Raw + 200 Edited Photos",
      "Cinematic Film 5–8 min + Reels",
      "Luxury Album + Mini + Box",
      "Full Ceremony Coverage",
    ],
    included: weddingIncluded("luxury"),
    popular: false,
    display_order: 3,
    active: true,
  },
  {
    id: 4,
    event_id: 3,
    name: "Essential",
    slug: "essential",
    subtitle: "Golden Hour Couple",
    price: 45000,
    duration: "4 Hours",
    features: ["1 Photographer", "80 Edited Photos", "Online Gallery", "All Raw Images"],
    included: [
      { label: "Team", value: "1 Photographer", icon: "Groups" },
      { label: "Photo Coverage", value: "All Raw + 80 Edited", icon: "Camera" },
      { label: "Coverage Duration", value: "4 Hours", icon: "Schedule" },
    ],
    popular: false,
    display_order: 1,
    active: true,
  },
  {
    id: 5,
    event_id: 3,
    name: "Signature",
    slug: "signature",
    subtitle: "Stills + Short Film",
    price: 95000,
    duration: "6 Hours",
    features: ["1 Photographer + 1 Videographer", "120 Edited Photos", "Cinematic Teaser", "Online Gallery"],
    included: [
      { label: "Team", value: "1 Photographer + 1 Videographer", icon: "Groups" },
      { label: "Photo Coverage", value: "All Raw + 120 Edited", icon: "Camera" },
      { label: "Video Coverage", value: "Cinematic Teaser 60–90 sec", icon: "Movie" },
      { label: "Coverage Duration", value: "6 Hours", icon: "Schedule" },
    ],
    popular: true,
    display_order: 2,
    active: true,
  },
  {
    id: 6,
    event_id: 4,
    name: "Essential",
    slug: "essential",
    subtitle: "Studio Soft Light",
    price: 18000,
    duration: "90 min",
    features: ["1 Photographer", "25 Edited Photos", "Props & Wraps", "Online Gallery"],
    included: [
      { label: "Team", value: "1 Photographer", icon: "Groups" },
      { label: "Photo Coverage", value: "25 Edited Photos", icon: "Camera" },
      { label: "Coverage Duration", value: "90 min", icon: "Schedule" },
    ],
    popular: true,
    display_order: 1,
    active: true,
  },
  {
    id: 7,
    event_id: 2,
    name: "Signature",
    slug: "signature",
    subtitle: "Ring Ceremony Story",
    price: 55000,
    duration: "1 Day",
    features: ["1 Photographer + 1 Videographer", "80 Edited Photos", "Highlight Reel", "Standard Album"],
    included: [
      { label: "Team", value: "1 Photographer + 1 Videographer", icon: "Groups" },
      { label: "Photo Coverage", value: "All Raw + 80 Edited", icon: "Camera" },
      { label: "Video Coverage", value: "Highlight Reel", icon: "Movie" },
      { label: "Coverage Duration", value: "1 Day", icon: "Schedule" },
    ],
    popular: true,
    display_order: 1,
    active: true,
  },
];

export const packageCompareRows: PackageCompareRow[] = [
  {
    id: 1,
    event_id: 1,
    label: "Coverage Duration",
    values: { essential: "2 Days", signature: "2 Days", luxury: "2 Days" },
    display_order: 1,
  },
  {
    id: 2,
    event_id: 1,
    label: "Photographers",
    values: { essential: "1", signature: "1", luxury: "2" },
    display_order: 2,
  },
  {
    id: 3,
    event_id: 1,
    label: "Videographers",
    values: { essential: "1", signature: "1", luxury: "2" },
    display_order: 3,
  },
  {
    id: 4,
    event_id: 1,
    label: "Edited Photos",
    values: { essential: "30", signature: "100", luxury: "200" },
    display_order: 4,
  },
  {
    id: 5,
    event_id: 1,
    label: "Cinematic Highlight",
    values: { essential: false, signature: "3–5 min", luxury: "5–8 min" },
    display_order: 5,
  },
  {
    id: 6,
    event_id: 1,
    label: "Reels / Teaser",
    values: { essential: false, signature: true, luxury: true },
    display_order: 6,
  },
  {
    id: 7,
    event_id: 1,
    label: "Photo Album",
    values: { essential: "Standard", signature: "Premium", luxury: "Luxury + Box" },
    display_order: 7,
  },
  {
    id: 8,
    event_id: 1,
    label: "Mini Album",
    values: { essential: false, signature: true, luxury: true },
    display_order: 8,
  },
  {
    id: 9,
    event_id: 1,
    label: "Raw Images",
    values: { essential: true, signature: true, luxury: true },
    display_order: 9,
  },
];

export const packageAddons: PackageAddon[] = [
  { id: 1, name: "Drone Coverage", icon: "Flight", price_label: "From ₹10,000", display_order: 1, active: true },
  { id: 2, name: "Extra Photographer", icon: "Camera", price_label: "From ₹5,000 / Day", display_order: 2, active: true },
  { id: 3, name: "Extra Videographer", icon: "Videocam", price_label: "From ₹6,000 / Day", display_order: 3, active: true },
  { id: 4, name: "Reels / Short Film", icon: "Movie", price_label: "From ₹5,000", display_order: 4, active: true },
  { id: 5, name: "Additional Album", icon: "MenuBook", price_label: "From ₹4,000", display_order: 5, active: true },
  { id: 6, name: "Frames & Prints", icon: "Photo", price_label: "On Request", display_order: 6, active: true },
];

export function getPackageEventBySlug(slug: string, events: PackageEvent[] = packageEvents) {
  return events.find((item) => item.slug === slug && item.active);
}

export function tiersForEvent(eventId: number, tiers: PackageTier[] = packageTiers) {
  return tiers
    .filter((item) => item.event_id === eventId && item.active)
    .sort((a, b) => a.display_order - b.display_order);
}

export function compareRowsForEvent(eventId: number, rows: PackageCompareRow[] = packageCompareRows) {
  return rows
    .filter((item) => item.event_id === eventId)
    .sort((a, b) => a.display_order - b.display_order);
}

export function activePackageEvents(events: PackageEvent[] = packageEvents) {
  return events.filter((item) => item.active).sort((a, b) => a.display_order - b.display_order);
}

export function activeAddons(addons: PackageAddon[] = packageAddons) {
  return addons.filter((item) => item.active).sort((a, b) => a.display_order - b.display_order);
}
