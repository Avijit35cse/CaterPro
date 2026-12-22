/**
 * Confirmed business display currency from BR-PLAT-001.
 *
 * Stripe account settlement/presentment support for BDT is NOT verified
 * (BR-PLAT-002, SRS 8.9), so currency fields remain typed as `string` rather
 * than a closed enum.
 */
export const BUSINESS_DISPLAY_CURRENCY = "BDT" as const;

/** JSON string representation of a MongoDB `ObjectId` (`docs/07-api-documentation.md` 3.2). */
export type EntityIdString = string;

/** JSON ISO 8601 UTC string representation of a BSON `Date` (`docs/07-api-documentation.md` 3.2). */
export type IsoUtcDateString = string;

/**
 * Placeholder JSON-safe monetary value type for public DTOs.
 *
 * `docs/07-api-documentation.md` Section 3.2 specifies that amounts are returned
 * as strings or numeric decimal-compatible values while exact JSON money
 * serialization remains PENDING (SRS 8.9). Do not treat this union as a
 * finalized wire format or expose raw BSON `Decimal128` in public DTOs.
 */
export type PendingSerializedMoney = string | number;

/** Shared UTC audit timestamps for persisted application documents. */
export interface AuditTimestampsDocument {
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

/** Shared ISO 8601 UTC audit timestamps for public DTOs. */
export interface AuditTimestampsDto {
  readonly createdAt: IsoUtcDateString;
  readonly updatedAt: IsoUtcDateString;
}
