/**
 * Temporary, clearly labeled UI preview data for the Block C dashboard foundations.
 * These shapes are intentionally isolated from future API response models.
 * No values here are live accounts, bookings, prices, payments, or approvals.
 */

export type DemoBookingStatus =
  | "Pending"
  | "Confirmed"
  | "Rejected"
  | "Cancelled";

export type DemoEventProgress =
  | "Not Applicable"
  | "Not Started"
  | "Preparation"
  | "In Progress"
  | "Completed";

/** Display-only summary; `Paid` is the confirmed verified outcome. */
export type DemoPaymentOutcomeLabel =
  | "Paid (verified demo)"
  | "Awaiting payment (demo)"
  | "No payment required (demo)";

export type DemoAttemptStatus = "Pending" | "Paid" | "Failed" | "Refunded";

export type DemoNotificationEvent =
  | "Booking Submitted"
  | "Booking Accepted"
  | "Booking Rejected"
  | "Event Progress Updated"
  | "Payment Successful";

export type DemoBooking = {
  id: string;
  packageName: string;
  packageId: string;
  customerLabel: string;
  managerLabel: string;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialRequirements: string;
  priceSnapshotPerPerson: number;
  totalSnapshotAmount: number;
  bookingStatus: DemoBookingStatus;
  eventProgress: DemoEventProgress;
  paymentOutcome: DemoPaymentOutcomeLabel;
  createdAt: string;
  menuHighlights: string[];
};

export const DEMO_BOOKINGS: DemoBooking[] = [
  {
    id: "demo-book-001",
    packageName: "Wedding Signature Feast",
    packageId: "demo-pkg-001",
    customerLabel: "Demo Customer 01",
    managerLabel: "Demo Catering Partner A",
    eventType: "Wedding reception",
    eventDate: "2026-12-28",
    eventLocation: "Demo venue, Dhaka",
    guestCount: 120,
    specialRequirements: "Demo note: vegetarian menu count to be confirmed.",
    priceSnapshotPerPerson: 850,
    totalSnapshotAmount: 102000,
    bookingStatus: "Pending",
    eventProgress: "Not Applicable",
    paymentOutcome: "No payment required (demo)",
    createdAt: "2026-12-10",
    menuHighlights: ["Welcome starters", "Main course selection", "Dessert table"],
  },
  {
    id: "demo-book-002",
    packageName: "Corporate Lunch Collection",
    packageId: "demo-pkg-002",
    customerLabel: "Demo Customer 02",
    managerLabel: "Demo Catering Partner A",
    eventType: "Quarterly business meeting",
    eventDate: "2027-01-08",
    eventLocation: "Demo office, Dhaka",
    guestCount: 40,
    specialRequirements: "Demo note: tea service before lunch.",
    priceSnapshotPerPerson: 480,
    totalSnapshotAmount: 19200,
    bookingStatus: "Confirmed",
    eventProgress: "Not Started",
    paymentOutcome: "No payment required (demo)",
    createdAt: "2026-12-08",
    menuHighlights: ["Light starters", "Buffet lunch", "Tea and snacks"],
  },
  {
    id: "demo-book-003",
    packageName: "Family Celebration Table",
    packageId: "demo-pkg-003",
    customerLabel: "Demo Customer 01",
    managerLabel: "Demo Catering Partner B",
    eventType: "Birthday dinner",
    eventDate: "2027-01-15",
    eventLocation: "Demo residence, Dhaka",
    guestCount: 60,
    specialRequirements: "Demo note: no pork or beef items.",
    priceSnapshotPerPerson: 620,
    totalSnapshotAmount: 37200,
    bookingStatus: "Confirmed",
    eventProgress: "In Progress",
    paymentOutcome: "No payment required (demo)",
    createdAt: "2026-12-05",
    menuHighlights: ["Shared appetizers", "Classic mains", "Sweet finish"],
  },
  {
    id: "demo-book-004",
    packageName: "Community Gathering Menu",
    packageId: "demo-pkg-004",
    customerLabel: "Demo Customer 03",
    managerLabel: "Demo Catering Partner A",
    eventType: "Community program",
    eventDate: "2026-12-18",
    eventLocation: "Demo community hall, Dhaka",
    guestCount: 80,
    specialRequirements: "Demo note: separate tea corner.",
    priceSnapshotPerPerson: 390,
    totalSnapshotAmount: 31200,
    bookingStatus: "Confirmed",
    eventProgress: "Completed",
    paymentOutcome: "Awaiting payment (demo)",
    createdAt: "2026-11-29",
    menuHighlights: ["Welcome snacks", "Main meal set", "Refreshing drinks"],
  },
  {
    id: "demo-book-005",
    packageName: "Wedding Signature Feast",
    packageId: "demo-pkg-001",
    customerLabel: "Demo Customer 04",
    managerLabel: "Demo Catering Partner B",
    eventType: "Wedding ceremony lunch",
    eventDate: "2026-12-04",
    eventLocation: "Demo venue, Chattogram",
    guestCount: 150,
    specialRequirements: "Demo note: stage-side dessert service.",
    priceSnapshotPerPerson: 850,
    totalSnapshotAmount: 127500,
    bookingStatus: "Confirmed",
    eventProgress: "Completed",
    paymentOutcome: "Paid (verified demo)",
    createdAt: "2026-11-12",
    menuHighlights: ["Welcome starters", "Main course selection", "Dessert table"],
  },
  {
    id: "demo-book-006",
    packageName: "Corporate Lunch Collection",
    packageId: "demo-pkg-002",
    customerLabel: "Demo Customer 02",
    managerLabel: "Demo Catering Partner A",
    eventType: "Internal team workshop",
    eventDate: "2026-12-02",
    eventLocation: "Demo office, Dhaka",
    guestCount: 30,
    specialRequirements: "Demo note: boxed lunch format.",
    priceSnapshotPerPerson: 480,
    totalSnapshotAmount: 14400,
    bookingStatus: "Rejected",
    eventProgress: "Not Applicable",
    paymentOutcome: "No payment required (demo)",
    createdAt: "2026-11-20",
    menuHighlights: ["Light starters", "Packed or buffet lunch options", "Dessert portion"],
  },
  {
    id: "demo-book-007",
    packageName: "Family Celebration Table",
    packageId: "demo-pkg-003",
    customerLabel: "Demo Customer 03",
    managerLabel: "Demo Catering Partner B",
    eventType: "Anniversary gathering",
    eventDate: "2026-12-20",
    eventLocation: "Demo residence, Dhaka",
    guestCount: 45,
    specialRequirements: "Demo note: child-friendly dessert options.",
    priceSnapshotPerPerson: 620,
    totalSnapshotAmount: 27900,
    bookingStatus: "Cancelled",
    eventProgress: "Not Applicable",
    paymentOutcome: "No payment required (demo)",
    createdAt: "2026-11-18",
    menuHighlights: ["Shared appetizers", "Classic mains", "Sweet finish"],
  },
];

export function getDemoBookingById(id: string): DemoBooking | undefined {
  return DEMO_BOOKINGS.find((booking) => booking.id === id);
}

export type DemoPaymentAttempt = {
  id: string;
  bookingId: string;
  customerLabel: string;
  managerLabel: string;
  amount: number;
  attemptStatus: DemoAttemptStatus;
  internalTransactionId: string;
  stripeIdentifier: string;
  paymentMethod: string;
  createdAt: string;
};

export const DEMO_PAYMENT_ATTEMPTS: DemoPaymentAttempt[] = [
  {
    id: "demo-attempt-001",
    bookingId: "demo-book-005",
    customerLabel: "Demo Customer 04",
    managerLabel: "Demo Catering Partner B",
    amount: 127500,
    attemptStatus: "Paid",
    internalTransactionId: "demo-txn-0001",
    stripeIdentifier: "Displayed when provided by backend",
    paymentMethod: "Pending definition",
    createdAt: "2026-12-05",
  },
  {
    id: "demo-attempt-002",
    bookingId: "demo-book-004",
    customerLabel: "Demo Customer 03",
    managerLabel: "Demo Catering Partner A",
    amount: 31200,
    attemptStatus: "Failed",
    internalTransactionId: "demo-txn-0002",
    stripeIdentifier: "Displayed when provided by backend",
    paymentMethod: "Pending definition",
    createdAt: "2026-12-19",
  },
  {
    id: "demo-attempt-003",
    bookingId: "demo-book-004",
    customerLabel: "Demo Customer 03",
    managerLabel: "Demo Catering Partner A",
    amount: 31200,
    attemptStatus: "Pending",
    internalTransactionId: "demo-txn-0003",
    stripeIdentifier: "Displayed when provided by backend",
    paymentMethod: "Pending definition",
    createdAt: "2026-12-20",
  },
  {
    id: "demo-attempt-004",
    bookingId: "demo-book-003",
    customerLabel: "Demo Customer 01",
    managerLabel: "Demo Catering Partner B",
    amount: 37200,
    attemptStatus: "Pending",
    internalTransactionId: "demo-txn-0004",
    stripeIdentifier: "Displayed when provided by backend",
    paymentMethod: "Pending definition",
    createdAt: "2026-12-21",
  },
];

export type DemoNotification = {
  id: string;
  eventType: DemoNotificationEvent;
  message: string;
  bookingId: string;
  createdAt: string;
  readState: "Unread" | "Read";
};

export const DEMO_NOTIFICATIONS: DemoNotification[] = [
  {
    id: "demo-notif-001",
    eventType: "Booking Submitted",
    message: "Demo notification: your booking request was recorded.",
    bookingId: "demo-book-001",
    createdAt: "2026-12-10",
    readState: "Read",
  },
  {
    id: "demo-notif-002",
    eventType: "Booking Accepted",
    message: "Demo notification: your request was accepted; event progress starts at Not Started.",
    bookingId: "demo-book-002",
    createdAt: "2026-12-09",
    readState: "Read",
  },
  {
    id: "demo-notif-003",
    eventType: "Event Progress Updated",
    message: "Demo notification: event progress is now In Progress.",
    bookingId: "demo-book-003",
    createdAt: "2026-12-17",
    readState: "Unread",
  },
  {
    id: "demo-notif-004",
    eventType: "Payment Successful",
    message: "Demo notification: a backend-verified payment was recorded.",
    bookingId: "demo-book-005",
    createdAt: "2026-12-05",
    readState: "Unread",
  },
];

export type DemoReview = {
  id: string;
  bookingId: string;
  packageName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  createdAt: string;
};

export const DEMO_CUSTOMER_REVIEWS: DemoReview[] = [
  {
    id: "demo-review-001",
    bookingId: "demo-book-005",
    packageName: "Wedding Signature Feast",
    rating: 5,
    text: "Demo review text for layout preview only. Not a public testimonial.",
    createdAt: "2026-12-06",
  },
];

export type DemoManagerPackage = {
  id: string;
  name: string;
  category: string;
  description: string;
  managerLabel: string;
  pricePerPerson: number;
  minimumGuestCount: number;
  menuHighlights: string[];
  additionalInfo: string[];
  linkedBookingCount: number;
};

export const DEMO_MANAGER_PACKAGES: DemoManagerPackage[] = [
  {
    id: "demo-pkg-001",
    name: "Wedding Signature Feast",
    category: "Wedding",
    description: "Demo package description for manager catalog layout preview.",
    managerLabel: "Demo Catering Partner A",
    pricePerPerson: 850,
    minimumGuestCount: 100,
    menuHighlights: ["Welcome starters", "Main course selection", "Dessert table", "Beverage station"],
    additionalInfo: ["Buffet setup placeholder", "Service staff planning placeholder"],
    linkedBookingCount: 2,
  },
  {
    id: "demo-pkg-002",
    name: "Corporate Lunch Collection",
    category: "Corporate",
    description: "Demo package description for manager catalog layout preview.",
    managerLabel: "Demo Catering Partner A",
    pricePerPerson: 480,
    minimumGuestCount: 25,
    menuHighlights: ["Light starters", "Packed or buffet lunch options", "Tea and snacks", "Dessert portion"],
    additionalInfo: ["Delivery timing placeholder", "Setup support placeholder"],
    linkedBookingCount: 2,
  },
  {
    id: "demo-pkg-003",
    name: "Family Celebration Table",
    category: "Family Event",
    description: "Demo package description for manager catalog layout preview.",
    managerLabel: "Demo Catering Partner B",
    pricePerPerson: 620,
    minimumGuestCount: 40,
    menuHighlights: ["Shared appetizers", "Classic mains", "Rice and bread selection", "Sweet finish"],
    additionalInfo: ["Table setup placeholder", "Serving flow placeholder"],
    linkedBookingCount: 2,
  },
];

export function getDemoManagerPackageById(id: string): DemoManagerPackage | undefined {
  return DEMO_MANAGER_PACKAGES.find((pkg) => pkg.id === id);
}

export type DemoCategory = {
  id: string;
  name: string;
  description: string;
  imageOrIcon: string;
};

export const DEMO_ADMIN_CATEGORIES: DemoCategory[] = [
  {
    id: "demo-cat-001",
    name: "Wedding",
    description: "Demo category for wedding catering packages.",
    imageOrIcon: "Placeholder (no image uploaded in demo)",
  },
  {
    id: "demo-cat-002",
    name: "Corporate",
    description: "Demo category for corporate catering packages.",
    imageOrIcon: "Placeholder (no image uploaded in demo)",
  },
  {
    id: "demo-cat-003",
    name: "Family Event",
    description: "Demo category for family celebration packages.",
    imageOrIcon: "Placeholder (no image uploaded in demo)",
  },
  {
    id: "demo-cat-004",
    name: "Community",
    description: "Demo category for community gathering packages.",
    imageOrIcon: "Placeholder (no image uploaded in demo)",
  },
];

export type DemoUser = {
  id: string;
  label: string;
  contactPlaceholder: string;
  role: "Customer" | "Catering Manager" | "Admin";
  joinedAt: string;
  bookingCount?: number;
};

export const DEMO_CUSTOMERS: DemoUser[] = [
  { id: "demo-user-001", label: "Demo Customer 01", contactPlaceholder: "Not shown in demo", role: "Customer", joinedAt: "2026-11-01", bookingCount: 2 },
  { id: "demo-user-002", label: "Demo Customer 02", contactPlaceholder: "Not shown in demo", role: "Customer", joinedAt: "2026-11-05", bookingCount: 2 },
  { id: "demo-user-003", label: "Demo Customer 03", contactPlaceholder: "Not shown in demo", role: "Customer", joinedAt: "2026-11-10", bookingCount: 2 },
  { id: "demo-user-004", label: "Demo Customer 04", contactPlaceholder: "Not shown in demo", role: "Customer", joinedAt: "2026-11-12", bookingCount: 1 },
];

export const DEMO_MANAGERS: DemoUser[] = [
  { id: "demo-mgr-001", label: "Demo Catering Partner A", contactPlaceholder: "Not shown in demo", role: "Catering Manager", joinedAt: "2026-09-15", bookingCount: 4 },
  { id: "demo-mgr-002", label: "Demo Catering Partner B", contactPlaceholder: "Not shown in demo", role: "Catering Manager", joinedAt: "2026-10-02", bookingCount: 3 },
];

export type DemoManagerAccessRequest = {
  id: string;
  requesterLabel: string;
  submittedAt: string;
  status: "Pending" | "Approved" | "Rejected";
  detailsPlaceholder: string;
};

export const DEMO_MANAGER_REQUESTS: DemoManagerAccessRequest[] = [
  {
    id: "demo-req-001",
    requesterLabel: "Demo Customer 05",
    submittedAt: "2026-12-18",
    status: "Pending",
    detailsPlaceholder: "Request fields, documents, and approval criteria are PENDING.",
  },
  {
    id: "demo-req-002",
    requesterLabel: "Demo Customer 06",
    submittedAt: "2026-12-12",
    status: "Pending",
    detailsPlaceholder: "Request fields, documents, and approval criteria are PENDING.",
  },
  {
    id: "demo-req-003",
    requesterLabel: "Demo Catering Partner B",
    submittedAt: "2026-10-02",
    status: "Approved",
    detailsPlaceholder: "Demo historical decision preview only.",
  },
];
