import { Decimal128, ObjectId } from "mongodb";

const INVALID_DATE_MESSAGE = "Cannot serialize an invalid date.";

export function isObjectId(value: unknown): value is ObjectId {
  return value instanceof ObjectId;
}

export function isDecimal128(value: unknown): value is Decimal128 {
  return value instanceof Decimal128;
}

export function isDate(value: unknown): value is Date {
  return value instanceof Date;
}

/**
 * Converts an ObjectId to the string form required by the JSON contract.
 * The returned value is a primitive string, never a raw BSON object.
 */
export function objectIdToHexString(value: ObjectId): string {
  return value.toHexString();
}

/**
 * Converts a Decimal128 to its canonical decimal string for internal use.
 *
 * This does NOT define the public JSON money representation. The API contract
 * leaves exact money serialization pending, so response DTOs must not use this
 * helper as an approved wire format until that decision is made.
 */
export function decimal128ToCanonicalString(value: Decimal128): string {
  return value.toString();
}

/**
 * Converts a BSON-backed Date to the ISO 8601 UTC string form required by the
 * JSON contract. Invalid dates are rejected without exposing driver details.
 */
export function dateToIsoUtcString(value: Date): string {
  if (!Number.isFinite(value.getTime())) {
    throw new Error(INVALID_DATE_MESSAGE);
  }

  return value.toISOString();
}
