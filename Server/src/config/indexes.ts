import type { CreateIndexesOptions, IndexDescription } from "mongodb";
import { COLLECTIONS, type ApplicationCollectionName } from "./collections.js";

export interface ApprovedIndexDefinition {
  readonly collection: ApplicationCollectionName;
  readonly name: string;
  readonly key: IndexDescription["key"];
  readonly options: Omit<CreateIndexesOptions, "name">;
}

// Only indexes explicitly present in docs/06-database-design.md Section 8 are
// defined here. Pending indexes (including stripeIdentifier) are intentionally
// omitted until their field names and behavior are approved.
export const APPROVED_INDEXES: readonly ApprovedIndexDefinition[] = [
  {
    collection: COLLECTIONS.users,
    name: "users_email_unique",
    key: { email: 1 },
    options: { unique: true },
  },
  {
    collection: COLLECTIONS.users,
    name: "users_role",
    key: { role: 1 },
    options: {},
  },
  {
    collection: COLLECTIONS.managerAccessRequests,
    name: "managerAccessRequests_userId_status_submittedAt",
    key: { userId: 1, status: 1, submittedAt: -1 },
    options: {},
  },
  {
    collection: COLLECTIONS.categories,
    name: "categories_name",
    key: { name: 1 },
    options: {},
  },
  {
    collection: COLLECTIONS.packages,
    name: "packages_categoryId_pricePerPerson",
    key: { categoryId: 1, pricePerPerson: 1 },
    options: {},
  },
  {
    collection: COLLECTIONS.packages,
    name: "packages_managerId_updatedAt",
    key: { managerId: 1, updatedAt: -1 },
    options: {},
  },
  {
    collection: COLLECTIONS.packages,
    name: "packages_isFeatured",
    key: { isFeatured: 1 },
    options: {},
  },
  {
    collection: COLLECTIONS.packages,
    name: "packages_search_text",
    key: { name: "text", description: "text", shortDescription: "text" },
    options: {},
  },
  {
    collection: COLLECTIONS.bookings,
    name: "bookings_bookingReference_unique",
    key: { bookingReference: 1 },
    options: { unique: true },
  },
  {
    collection: COLLECTIONS.bookings,
    name: "bookings_customerId_createdAt",
    key: { customerId: 1, createdAt: -1 },
    options: {},
  },
  {
    collection: COLLECTIONS.bookings,
    name: "bookings_managerId_bookingStatus_event_eventDate",
    key: { managerId: 1, bookingStatus: 1, "event.eventDate": 1 },
    options: {},
  },
  {
    collection: COLLECTIONS.bookings,
    name: "bookings_managerId_eventProgress",
    key: { managerId: 1, eventProgress: 1 },
    options: {},
  },
  {
    collection: COLLECTIONS.bookings,
    name: "bookings_bookingStatus_eventProgress",
    key: { bookingStatus: 1, eventProgress: 1 },
    options: {},
  },
  {
    collection: COLLECTIONS.bookings,
    name: "bookings_bookingStatus_eventProgress_bookingPaymentOutcome",
    key: { bookingStatus: 1, eventProgress: 1, bookingPaymentOutcome: 1 },
    options: {},
  },
  {
    collection: COLLECTIONS.bookings,
    name: "bookings_packageId",
    key: { packageId: 1 },
    options: {},
  },
  {
    collection: COLLECTIONS.bookings,
    name: "bookings_search_text",
    key: {
      "customerSnapshot.name": "text",
      "packageSnapshot.packageName": "text",
    },
    options: {},
  },
  {
    collection: COLLECTIONS.paymentAttempts,
    name: "paymentAttempts_internalTransactionId_unique",
    key: { internalTransactionId: 1 },
    options: { unique: true },
  },
  {
    collection: COLLECTIONS.paymentAttempts,
    name: "paymentAttempts_bookingId_createdAt",
    key: { bookingId: 1, createdAt: -1 },
    options: {},
  },
  {
    collection: COLLECTIONS.paymentAttempts,
    name: "paymentAttempts_customerId_createdAt",
    key: { customerId: 1, createdAt: -1 },
    options: {},
  },
  {
    collection: COLLECTIONS.paymentAttempts,
    name: "paymentAttempts_managerId_attemptStatus_createdAt",
    key: { managerId: 1, attemptStatus: 1, createdAt: -1 },
    options: {},
  },
  {
    collection: COLLECTIONS.paymentAttempts,
    name: "paymentAttempts_attemptStatus",
    key: { attemptStatus: 1 },
    options: {},
  },
  {
    collection: COLLECTIONS.paymentAttempts,
    name: "paymentAttempts_bookingId_paid_unique",
    key: { bookingId: 1 },
    options: {
      unique: true,
      partialFilterExpression: { attemptStatus: "Paid" },
    },
  },
  {
    collection: COLLECTIONS.reviews,
    name: "reviews_bookingId_unique",
    key: { bookingId: 1 },
    options: { unique: true },
  },
  {
    collection: COLLECTIONS.reviews,
    name: "reviews_customerId_createdAt",
    key: { customerId: 1, createdAt: -1 },
    options: {},
  },
  {
    collection: COLLECTIONS.notifications,
    name: "notifications_customerId_readState_createdAt",
    key: { customerId: 1, readState: 1, createdAt: -1 },
    options: {},
  },
  {
    collection: COLLECTIONS.notifications,
    name: "notifications_customerId_eventType_createdAt",
    key: { customerId: 1, eventType: 1, createdAt: -1 },
    options: {},
  },
  {
    collection: COLLECTIONS.notifications,
    name: "notifications_context_bookingId",
    key: { "context.bookingId": 1 },
    options: {},
  },
];
