export type NavItem = {
  label: string;
  href: string;
};

export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export type DemoPackage = {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  pricePerPerson: number;
  minimumGuestCount: number;
  image: {
    src: string;
    alt: string;
  };
  menuHighlights: string[];
  includes: string[];
  note: string;
};

export const DEMO_FEATURED_PACKAGES: DemoPackage[] = [
  {
    id: "demo-wedding",
    name: "Wedding Signature Feast",
    shortDescription:
      "A celebratory spread designed for large gatherings, with balanced courses and polished presentation.",
    description:
      "This sample package layout shows how a full catering package can present its menu, pricing, and event details. It is demo content for preview only and is not a live CaterPro listing.",
    category: "Wedding",
    pricePerPerson: 850,
    minimumGuestCount: 100,
    image: {
      src: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=1200&q=80",
      alt: "Plated catering dishes arranged for a formal event table",
    },
    menuHighlights: ["Welcome starters", "Main course selection", "Dessert table", "Beverage station"],
    includes: ["Buffet setup preview", "Service staff planning placeholder", "Menu cards placeholder"],
    note: "Demo listing for layout preview only.",
  },
  {
    id: "demo-corporate",
    name: "Corporate Lunch Collection",
    shortDescription:
      "A practical, refined menu for meetings and office events where timing and consistency matter.",
    description:
      "This sample package layout demonstrates a corporate catering offer with clear per-person pricing. It is demo content for preview only and is not a live CaterPro listing.",
    category: "Corporate",
    pricePerPerson: 480,
    minimumGuestCount: 25,
    image: {
      src: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80",
      alt: "A catered lunch table with savory dishes and fresh sides",
    },
    menuHighlights: ["Light starters", "Packed or buffet lunch options", "Tea and snacks", "Dessert portion"],
    includes: ["Delivery timing placeholder", "Setup support placeholder", "Dietary label placeholder"],
    note: "Demo listing for layout preview only.",
  },
  {
    id: "demo-family",
    name: "Family Celebration Table",
    shortDescription:
      "Comfort-forward favorites for birthdays and family milestones, planned around a clear per-person price.",
    description:
      "This sample package layout shows how family-event catering can be presented with menu highlights and guest minimums. It is demo content for preview only and is not a live CaterPro listing.",
    category: "Family Event",
    pricePerPerson: 620,
    minimumGuestCount: 40,
    image: {
      src: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
      alt: "Warm family-style meal with shared dishes on a wooden table",
    },
    menuHighlights: ["Shared appetizers", "Classic mains", "Rice and bread selection", "Sweet finish"],
    includes: ["Table setup placeholder", "Serving flow placeholder", "Family-style presentation placeholder"],
    note: "Demo listing for layout preview only.",
  },
  {
    id: "demo-community",
    name: "Community Gathering Menu",
    shortDescription:
      "A generous, easy-to-serve package format for community programs and larger casual events.",
    description:
      "This sample package layout illustrates a larger gathering package. It is demo content for preview only and is not a live CaterPro listing.",
    category: "Community",
    pricePerPerson: 390,
    minimumGuestCount: 60,
    image: {
      src: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1200&q=80",
      alt: "Shared pasta meal served for a group gathering",
    },
    menuHighlights: ["Welcome snacks", "Main meal set", "Vegetarian option placeholder", "Refreshing drinks"],
    includes: ["Bulk serving placeholder", "Event-day coordination placeholder", "Cleanup planning placeholder"],
    note: "Demo listing for layout preview only.",
  },
];

export function getDemoPackageById(id: string): DemoPackage | undefined {
  return DEMO_FEATURED_PACKAGES.find((pkg) => pkg.id === id);
}

export const DEMO_PACKAGE_CATEGORIES = Array.from(
  new Set(DEMO_FEATURED_PACKAGES.map((pkg) => pkg.category)),
);
