export const COLLECTIONS = {
  users: "users",
  managerAccessRequests: "managerAccessRequests",
  categories: "categories",
  packages: "packages",
  bookings: "bookings",
  paymentAttempts: "paymentAttempts",
  reviews: "reviews",
  notifications: "notifications",
} as const;

export type ApplicationCollectionName =
  (typeof COLLECTIONS)[keyof typeof COLLECTIONS];
