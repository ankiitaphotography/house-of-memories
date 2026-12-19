import type { WebsiteHomeContent } from "@/types";

export const websiteNav = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Portfolio", href: "/stories" },
  { label: "Packages", href: "/packages" },
  { label: "Services", href: "/#services" },
  { label: "Contact", href: "/#contact" },
];

export const websiteHero = {
  kicker: "More than photographs",
  title: "Stories That Stay Forever",
  copy: "House of Memories captures the quiet glances, the loud celebrations, and the chapters you will want to keep.",
  points: [
    "Wedding, family, and portrait stories across India",
    "Cinematic films with the same care as still frames",
    "A calm booking path from enquiry to delivery",
  ],
  image: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=80",
  aside: "Your story, our frame, forever.",
};

export const websiteSpecialties = [
  { label: "Wedding", icon: "Favorite" },
  { label: "Pre-Wedding", icon: "Park" },
  { label: "Engagement", icon: "Diamond" },
  { label: "Maternity", icon: "Spa" },
  { label: "Newborn", icon: "ChildCare" },
  { label: "Baby Shoot", icon: "Toys" },
  { label: "Pre-Birthday", icon: "CardGiftcard" },
  { label: "Birthday", icon: "Cake" },
  { label: "Family", icon: "Groups" },
  { label: "Fashion", icon: "Checkroom" },
  { label: "Talk", icon: "Mic" },
  { label: "Modelling", icon: "Camera" },
];

export const websiteServices = [
  {
    title: "Candid Photography",
    copy: "Unposed frames from the in-between moments.",
    image: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Traditional Photography",
    copy: "Classic portraits for family albums and rituals.",
    image: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Cinematic Video",
    copy: "Films with light, sound, and a story arc.",
    image: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
    video: true,
  },
  {
    title: "Traditional Video",
    copy: "Full ceremony coverage your family can replay.",
    image: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Photobooks",
    copy: "Designed albums that sit on the living-room table.",
    image: "https://images.unsplash.com/photo-1571502189597-d7d3a0f114fd?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Drone Shoot",
    copy: "Wide venue and destination views from above.",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
  },
];

export const websiteStories = [
  {
    title: "Pre-Wedding",
    copy: "Golden hour in the hills.",
    image: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Engagement",
    copy: "Rings, laughter, and soft light.",
    image: "https://images.unsplash.com/photo-1529634597503-139d3726fed5?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Maternity",
    copy: "The quiet wait before a name.",
    image: "https://images.unsplash.com/photo-1544126592-807ade215a0b?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Weddings",
    copy: "Two families, one evening.",
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Baby Shoot",
    copy: "First stretches and sleepy hands.",
    image: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Family",
    copy: "Everyone in one frame, finally.",
    image: "https://images.unsplash.com/photo-1609220136736-443140cffec6?auto=format&fit=crop&w=900&q=80",
  },
];

export const websiteStats = [
  { value: "500+", label: "Happy clients" },
  { value: "10,000+", label: "Frames delivered" },
  { value: "8+", label: "Years of stories" },
  { value: "4.9", label: "Client rating" },
];

export const websiteAbout = {
  eyebrow: "About House of Memories",
  title: "Capturing life’s most beautiful chapters",
  copy: "We are a team of photographers and filmmakers who treat every booking as a family story, not a checklist.",
  button_label: "Know our story",
  button_url: "#contact",
  image: "https://images.unsplash.com/photo-1571502189597-d7d3a0f114fd?auto=format&fit=crop&w=900&q=80",
  still: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=700&q=80",
};

/** Home page packages strip — tier IDs point at Website Events packages (live name/price/duration). */
export const websiteHomePackages = {
  title: "Packages",
  subtitle: "Explore full event packages, comparisons, and add-ons.",
  cta_label: "Explore all packages",
  cta_url: "/packages",
  highlights: [{ tier_id: 2 }, { tier_id: 5 }, { tier_id: 3 }],
};

export const websiteReviews = [
  {
    id: 1,
    name: "Priya & Rahul",
    event: "Wedding",
    quote: "They stayed quiet when it mattered and caught every glance we would have missed.",
    rating: 5,
    active: true,
  },
  {
    id: 2,
    name: "Meera & Karan",
    event: "Pre-Wedding",
    quote: "The film felt like us — not a template. We still watch it on Sundays.",
    rating: 5,
    active: true,
  },
  {
    id: 3,
    name: "Aditi Bose",
    event: "Baby Shoot",
    quote: "Soft, unhurried, and so kind with a newborn. The album is already a family favourite.",
    rating: 5,
    active: true,
  },
];

export const websiteContact = {
  phone: "+91 98765 43100",
  email: "hello@houseofmemories.com",
  address: "House of Memories Studio, India",
  ctaImage: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1800&q=80",
};

/** Seed / fallback for DB-backed home media (`website_home` collection). */
export const websiteHomeContent: WebsiteHomeContent = {
  hero: websiteHero,
  services: websiteServices,
  stories: websiteStories,
  about: websiteAbout,
  contact: websiteContact,
  packages: websiteHomePackages,
  reviews: websiteReviews,
};
