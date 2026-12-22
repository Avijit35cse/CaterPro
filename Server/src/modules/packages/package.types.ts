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
  PendingSerializedMoney,
} from "../../types/domain.js";

/**
 * Embedded menu item document stored inside `packages.menuItems[]`.
 * Menu items are embedded in `packages`; no separate `menuItems` collection exists.
 * `foodCategory` intentionally has no enum because no taxonomy is confirmed.
 */
export interface PackageMenuItemDocument {
  readonly menuItemId: ObjectId;
  readonly name: string;
  readonly description?: string;
  readonly foodCategory: string;
  readonly imageUrl?: string;
}

/**
 * Persistence schema for the `packages` collection (`docs/06-database-design.md` 6.4).
 *
 * `_id: ObjectId` is added on stored reads via `MongoStoredDocument` and
 * remains optional on inserts via `MongoInsertDocument`.
 *
 * PENDING fields intentionally omitted (BSON type "Not defined" in Database Design 6.4):
 * - `availabilityStatus`: Catering Manager-controlled for own packages; allowed values,
 *   transitions, and effects remain PENDING (BR-PKG-001, SRS 8.11).
 * - `visibility`: Admin-controlled platform-wide; allowed values, transitions, and
 *   effects remain PENDING (BR-PKG-002, SRS 8.11).
 */
export interface PackageDocument extends AuditTimestampsDocument {
  readonly managerId: ObjectId;
  readonly categoryId: ObjectId;
  readonly name: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly images: readonly string[];
  readonly pricePerPerson: Decimal128;
  readonly minimumGuestCount: Int32;
  readonly menuItems: readonly PackageMenuItemDocument[];
  readonly additionalInformation?: string;
  readonly isFeatured?: boolean;
}

/** Stored `packages` document returned by the MongoDB driver. */
export type StoredPackageDocument = MongoStoredDocument<PackageDocument>;

/** Insert shape for `packages` before MongoDB assigns `_id`. */
export type PackageInsertDocument = MongoInsertDocument<PackageDocument>;

/** Typed collection handle alias for `packages`. */
export type PackageCollection = MongoCollection<PackageDocument>;

/** JSON-safe embedded menu item DTO (no raw BSON). */
export interface PackageMenuItemDto {
  readonly menuItemId: EntityIdString;
  readonly name: string;
  readonly description?: string;
  readonly foodCategory: string;
  readonly imageUrl?: string;
}

/**
 * JSON-safe `packages` DTO (`docs/06-database-design.md` 6.4).
 * Uses `PendingSerializedMoney` for `pricePerPerson` until SRS 8.9 finalizes
 * JSON money serialization. Pending `availabilityStatus` and `visibility`
 * fields remain omitted (SRS 8.11).
 */
export interface PackageDto extends AuditTimestampsDto {
  readonly id: EntityIdString;
  readonly managerId: EntityIdString;
  readonly categoryId: EntityIdString;
  readonly name: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly images: readonly string[];
  readonly pricePerPerson: PendingSerializedMoney;
  readonly minimumGuestCount: number;
  readonly menuItems: readonly PackageMenuItemDto[];
  readonly additionalInformation?: string;
  readonly isFeatured?: boolean;
}
