import type { Decimal128, ObjectId } from "mongodb";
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

/** Confirmed MVP payment provider (`FR-PAY-001`, `BR-PLAT-004`). */
export const PAYMENT_PROVIDERS = ["Stripe"] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

/**
 * Confirmed `paymentAttempts.attemptStatus` values (`BR-PAY-003`, `BR-PAY-004`, `BR-PAY-014`).
 * `"Refunded"` is supported for tracking/display only; no refund workflow is confirmed (SRS 8.6).
 */
export const PAYMENT_ATTEMPT_STATUSES = [
  "Pending",
  "Paid",
  "Failed",
  "Refunded",
] as const;
export type PaymentAttemptStatus = (typeof PAYMENT_ATTEMPT_STATUSES)[number];

/**
 * Normalized backend verification evidence recorded on `paymentAttempts.verification`.
 * Sub-fields are optional because they are conditional on the verification outcome.
 */
export interface PaymentVerificationDocument {
  readonly verifiedByBackend?: boolean;
  readonly verifiedAmount?: Decimal128;
  readonly bookingReferenceChecked?: boolean;
  readonly internalIdMatched?: boolean;
}

/**
 * Reserved placeholder for idempotency/audit verification event entries.
 * Exact provider event fields remain PENDING (SRS 8.10).
 */
export type PaymentVerificationEventDocument = Readonly<Record<string, unknown>>;

/**
 * Persistence schema for the `paymentAttempts` collection
 * (`docs/06-database-design.md` 6.6).
 *
 * `_id: ObjectId` is added on stored reads via `MongoStoredDocument` and
 * remains optional on inserts via `MongoInsertDocument`.
 *
 * `internalTransactionId` and `stripeIdentifier` are logical names kept separate;
 * exact wire field naming and Stripe verification response shape remain PENDING (SRS 8.10).
 */
export interface PaymentAttemptDocument extends AuditTimestampsDocument {
  readonly internalTransactionId: string;
  readonly bookingId: ObjectId;
  readonly customerId: ObjectId;
  readonly managerId: ObjectId;
  readonly amount: Decimal128;
  /** Business display currency (expected `"BDT"`); no Stripe settlement assumption. */
  readonly currency: string;
  readonly provider: PaymentProvider;
  /**
   * Conditional payment method display value (`BR-PAY-015`).
   * Exact stored/displayed values depend on the selected Stripe flow and remain PENDING.
   */
  readonly paymentMethod?: string;
  readonly attemptStatus: PaymentAttemptStatus;
  /** Logical placeholder for Stripe transaction/payment identifier (PENDING, SRS 8.10). */
  readonly stripeIdentifier?: string;
  readonly initiatedAt: Date;
  readonly verifiedAt?: Date;
  readonly failedAt?: Date;
  readonly verification?: PaymentVerificationDocument;
  readonly verificationEvents?: readonly PaymentVerificationEventDocument[];
}

/** Stored `paymentAttempts` document returned by the MongoDB driver. */
export type StoredPaymentAttemptDocument =
  MongoStoredDocument<PaymentAttemptDocument>;

/** Insert shape for `paymentAttempts` before MongoDB assigns `_id`. */
export type PaymentAttemptInsertDocument =
  MongoInsertDocument<PaymentAttemptDocument>;

/** Typed collection handle alias for `paymentAttempts`. */
export type PaymentAttemptCollection = MongoCollection<PaymentAttemptDocument>;

/** JSON-safe verification evidence DTO (no raw BSON). */
export interface PaymentVerificationDto {
  readonly verifiedByBackend?: boolean;
  readonly verifiedAmount?: PendingSerializedMoney;
  readonly bookingReferenceChecked?: boolean;
  readonly internalIdMatched?: boolean;
}

/**
 * JSON-safe `paymentAttempts` DTO (`docs/06-database-design.md` 6.6).
 * Monetary fields use `PendingSerializedMoney` until SRS 8.9 finalizes JSON
 * money serialization. Raw provider `verificationEvents` are intentionally omitted.
 */
export interface PaymentAttemptDto extends AuditTimestampsDto {
  readonly id: EntityIdString;
  readonly internalTransactionId: string;
  readonly bookingId: EntityIdString;
  readonly customerId: EntityIdString;
  readonly managerId: EntityIdString;
  readonly amount: PendingSerializedMoney;
  readonly currency: string;
  readonly provider: PaymentProvider;
  readonly paymentMethod?: string;
  readonly attemptStatus: PaymentAttemptStatus;
  readonly stripeIdentifier?: string;
  readonly initiatedAt: IsoUtcDateString;
  readonly verifiedAt?: IsoUtcDateString;
  readonly failedAt?: IsoUtcDateString;
  readonly verification?: PaymentVerificationDto;
}
