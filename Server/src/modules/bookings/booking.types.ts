import type { Decimal128, Int32, ObjectId } from "mongodb";
import type {
  MongoCollection,
  MongoInsertDocument,
  MongoStoredDocument,
} from "../../data/mongo-types.js";
import type {
  AuditTimestampsDocument,
  AuditTimestampsDto,
  EntityIdString,
  IsoUtcDateString,
  PendingSerializedMoney,
} from "../../types/domain.js";

/**
 * Confirmed `bookings.bookingStatus` values (`BR-STAT-002`).
 * Intentionally excludes `"Completed"`; service completion is recorded in
 * `eventProgress = "Completed"` while `bookingStatus` remains `"Confirmed"` (`BR-STAT-011`).
 */
export const BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Rejected",
  "Cancelled",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Confirmed `bookings.eventProgress` values (`BR-STAT-003`). */
export const EVENT_PROGRESS_VALUES = [
  "Not Applicable",
  "Not Started",
  "Preparation",
  "In Progress",
  "Completed",
] as const;
export type EventProgress = (typeof EVENT_PROGRESS_VALUES)[number];

/** Confirmed `bookings.bookingPaymentOutcome` values (`SRS 7.3/7.4`). */
export const BOOKING_PAYMENT_OUTCOMES = ["Awaiting Payment", "Paid"] as const;
export type BookingPaymentOutcome = (typeof BOOKING_PAYMENT_OUTCOMES)[number];

/** Immutable booking-time pricing snapshot (`BR-BOOK-003`, `BR-BOOK-004`). */
export interface BookingPricingSnapshotDocument {
  readonly pricePerPerson: Decimal128;
  readonly guestCount: Int32;
  readonly totalAmount: Decimal128;
  /** Business display currency (expected `"BDT"`); no Stripe settlement assumption. */
  readonly currency: string;
  readonly calculatedAt: Date;
}

/**
 * Event details embedded on a booking request.
 * `eventType` is a required non-empty string; NO enum is defined (`BR-BOOK-006`, `BR-BOOK-007`).
 */
export interface BookingEventDocument {
  readonly eventDate: Date;
  readonly eventType: string;
  readonly location: string;
  readonly specialRequirements?: string;
}

/** Conditional summary of the verified successful payment attempt. */
export interface BookingVerifiedPaymentDocument {
  readonly paymentAttemptId: ObjectId;
  readonly amount: Decimal128;
  readonly verifiedAt: Date;
}

/** Immutable menu item copy stored inside `bookings.packageSnapshot.menuItems[]`. */
export interface BookingPackageSnapshotMenuItemDocument {
  readonly menuItemId: ObjectId;
  readonly name: string;
  readonly description?: string;
  readonly foodCategory: string;
  readonly imageUrl?: string;
}

/** Immutable manager business display snapshot stored inside `bookings.packageSnapshot`. */
export interface BookingPackageSnapshotManagerBusinessDocument {
  readonly businessName?: string;
  readonly description?: string;
  readonly contactNumber?: string;
  readonly address?: string;
  readonly imageUrl?: string;
}

/** Immutable package, menu, and manager business display snapshot at booking time. */
export interface BookingPackageSnapshotDocument {
  readonly packageName: string;
  readonly description?: string;
  readonly categoryName?: string;
  readonly menuItems: readonly BookingPackageSnapshotMenuItemDocument[];
  readonly managerBusiness?: BookingPackageSnapshotManagerBusinessDocument;
}

/** Minimal customer display/search snapshot stored on `bookings.customerSnapshot`. */
export interface BookingCustomerSnapshotDocument {
  readonly name?: string;
}

/** Audit entry for changes to `bookings.bookingStatus`. */
export interface BookingStatusHistoryEntryDocument {
  readonly from: BookingStatus;
  readonly to: BookingStatus;
  readonly changedAt: Date;
  readonly changedBy: ObjectId;
}

/** Audit entry for changes to `bookings.eventProgress`. */
export interface EventProgressHistoryEntryDocument {
  readonly from: EventProgress;
  readonly to: EventProgress;
  readonly changedAt: Date;
  readonly changedBy: ObjectId;
}

/**
 * Persistence schema for the `bookings` collection (`docs/06-database-design.md` 6.5).
 *
 * `_id: ObjectId` is added on stored reads via `MongoStoredDocument` and
 * remains optional on inserts via `MongoInsertDocument`.
 *
 * No quotation, negotiation, advance/partial payment, or confirmed-booking
 * exception fields are included.
 */
export interface BookingDocument extends AuditTimestampsDocument {
  readonly bookingReference: string;
  readonly customerId: ObjectId;
  readonly managerId: ObjectId;
  readonly packageId: ObjectId;
  readonly pricingSnapshot: BookingPricingSnapshotDocument;
  readonly event: BookingEventDocument;
  readonly bookingStatus: BookingStatus;
  readonly eventProgress: EventProgress;
  readonly bookingPaymentOutcome: BookingPaymentOutcome;
  readonly verifiedPayment?: BookingVerifiedPaymentDocument;
  readonly packageSnapshot: BookingPackageSnapshotDocument;
  readonly customerSnapshot?: BookingCustomerSnapshotDocument;
  readonly bookingStatusHistory?: readonly BookingStatusHistoryEntryDocument[];
  readonly eventProgressHistory?: readonly EventProgressHistoryEntryDocument[];
}

/** Stored `bookings` document returned by the MongoDB driver. */
export type StoredBookingDocument = MongoStoredDocument<BookingDocument>;

/** Insert shape for `bookings` before MongoDB assigns `_id`. */
export type BookingInsertDocument = MongoInsertDocument<BookingDocument>;

/** Typed collection handle alias for `bookings`. */
export type BookingCollection = MongoCollection<BookingDocument>;

/** JSON-safe pricing snapshot DTO (no raw BSON). */
export interface BookingPricingSnapshotDto {
  readonly pricePerPerson: PendingSerializedMoney;
  readonly guestCount: number;
  readonly totalAmount: PendingSerializedMoney;
  readonly currency: string;
  readonly calculatedAt: IsoUtcDateString;
}

/** JSON-safe booking event DTO (no raw BSON). */
export interface BookingEventDto {
  readonly eventDate: IsoUtcDateString;
  readonly eventType: string;
  readonly location: string;
  readonly specialRequirements?: string;
}

/** JSON-safe verified payment summary DTO (no raw BSON). */
export interface BookingVerifiedPaymentDto {
  readonly paymentAttemptId: EntityIdString;
  readonly amount: PendingSerializedMoney;
  readonly verifiedAt: IsoUtcDateString;
}

/** JSON-safe snapshot menu item DTO (no raw BSON). */
export interface BookingPackageSnapshotMenuItemDto {
  readonly menuItemId: EntityIdString;
  readonly name: string;
  readonly description?: string;
  readonly foodCategory: string;
  readonly imageUrl?: string;
}

/** JSON-safe snapshot manager business DTO (no raw BSON). */
export interface BookingPackageSnapshotManagerBusinessDto {
  readonly businessName?: string;
  readonly description?: string;
  readonly contactNumber?: string;
  readonly address?: string;
  readonly imageUrl?: string;
}

/** JSON-safe package snapshot DTO (no raw BSON). */
export interface BookingPackageSnapshotDto {
  readonly packageName: string;
  readonly description?: string;
  readonly categoryName?: string;
  readonly menuItems: readonly BookingPackageSnapshotMenuItemDto[];
  readonly managerBusiness?: BookingPackageSnapshotManagerBusinessDto;
}

/** JSON-safe customer snapshot DTO (no raw BSON). */
export interface BookingCustomerSnapshotDto {
  readonly name?: string;
}

/** JSON-safe booking status history entry DTO (no raw BSON). */
export interface BookingStatusHistoryEntryDto {
  readonly from: BookingStatus;
  readonly to: BookingStatus;
  readonly changedAt: IsoUtcDateString;
  readonly changedBy: EntityIdString;
}

/** JSON-safe event progress history entry DTO (no raw BSON). */
export interface EventProgressHistoryEntryDto {
  readonly from: EventProgress;
  readonly to: EventProgress;
  readonly changedAt: IsoUtcDateString;
  readonly changedBy: EntityIdString;
}

/**
 * JSON-safe `bookings` DTO (`docs/06-database-design.md` 6.5).
 * Monetary fields use `PendingSerializedMoney` until SRS 8.9 finalizes JSON
 * money serialization.
 */
export interface BookingDto extends AuditTimestampsDto {
  readonly id: EntityIdString;
  readonly bookingReference: string;
  readonly customerId: EntityIdString;
  readonly managerId: EntityIdString;
  readonly packageId: EntityIdString;
  readonly pricingSnapshot: BookingPricingSnapshotDto;
  readonly event: BookingEventDto;
  readonly bookingStatus: BookingStatus;
  readonly eventProgress: EventProgress;
  readonly bookingPaymentOutcome: BookingPaymentOutcome;
  readonly verifiedPayment?: BookingVerifiedPaymentDto;
  readonly packageSnapshot: BookingPackageSnapshotDto;
  readonly customerSnapshot?: BookingCustomerSnapshotDto;
  readonly bookingStatusHistory?: readonly BookingStatusHistoryEntryDto[];
  readonly eventProgressHistory?: readonly EventProgressHistoryEntryDto[];
}
