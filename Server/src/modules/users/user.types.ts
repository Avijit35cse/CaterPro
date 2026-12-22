import type {
  MongoCollection,
  MongoInsertDocument,
  MongoStoredDocument,
} from "../../data/mongo-types.js";
import type {
  AuditTimestampsDocument,
  AuditTimestampsDto,
  EntityIdString,
} from "../../types/domain.js";

/**
 * Confirmed registered application roles (`BR-AUTH-001`).
 * Guest is unauthenticated and is intentionally not a stored role.
 */
export const USER_ROLES = ["Customer", "Catering Manager", "Admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Optional personal/profile fields stored on `users.profile`. */
export interface UserProfileDocument {
  readonly contactNumber?: string;
  readonly address?: string;
  readonly imageUrl?: string;
}

/**
 * Conditional manager business profile stored on `users.businessProfile`.
 * Exact completeness rules are not fully specified in the SRS.
 */
export interface ManagerBusinessProfileDocument {
  readonly businessName?: string;
  readonly description?: string;
  readonly contactNumber?: string;
  readonly address?: string;
  readonly imageUrl?: string;
}

/**
 * Reserved placeholder for `users.roleAudit`.
 * Exact audit metadata fields and retention remain PENDING (SRS 8.3).
 * Do not add unapproved fields here.
 */
export type UserRoleAuditDocument = Readonly<Record<string, unknown>>;

/**
 * Persistence schema for the `users` collection (`docs/06-database-design.md` 6.1).
 *
 * `_id: ObjectId` is intentionally omitted from the base schema so
 * `MongoStoredDocument<UserDocument>` exposes required `_id: ObjectId` and
 * `MongoInsertDocument<UserDocument>` keeps `_id` optional on insert.
 *
 * Password hashes, OAuth tokens, and session tokens are Better Auth-managed
 * and MUST NOT be stored on this application document.
 */
export interface UserDocument extends AuditTimestampsDocument {
  readonly email: string;
  readonly name: string;
  readonly role: UserRole;
  readonly profile?: UserProfileDocument;
  readonly businessProfile?: ManagerBusinessProfileDocument;
  /**
   * Optional / reserved for Admin activation/deactivation of Catering Manager accounts.
   * Exact storage, session, authorization, and deactivation effects remain PENDING
   * (FR-ADM-002, A L369, SRS 8.3).
   */
  readonly managerActive?: boolean;
  /** Reserved Admin role-change audit metadata; exact fields remain PENDING. */
  readonly roleAudit?: UserRoleAuditDocument;
}

/** Stored `users` document returned by the MongoDB driver. */
export type StoredUserDocument = MongoStoredDocument<UserDocument>;

/** Insert shape for `users` before MongoDB assigns `_id`. */
export type UserInsertDocument = MongoInsertDocument<UserDocument>;

/** Typed collection handle alias for `users`. */
export type UserCollection = MongoCollection<UserDocument>;

/** Public/JSON-safe profile DTO (no raw BSON). */
export interface UserProfileDto {
  readonly contactNumber?: string;
  readonly address?: string;
  readonly imageUrl?: string;
}

/** Public/JSON-safe manager business profile DTO (no raw BSON). */
export interface ManagerBusinessProfileDto {
  readonly businessName?: string;
  readonly description?: string;
  readonly contactNumber?: string;
  readonly address?: string;
  readonly imageUrl?: string;
}

/**
 * JSON-safe application user DTO (`docs/06-database-design.md` 6.1).
 * Excludes raw BSON, Better Auth secrets, and reserved `roleAudit` metadata.
 * `managerActive` is intentionally omitted until SRS 8.3 defines its API contract.
 */
export interface UserDto extends AuditTimestampsDto {
  readonly id: EntityIdString;
  readonly email: string;
  readonly name: string;
  readonly role: UserRole;
  readonly profile?: UserProfileDto;
  readonly businessProfile?: ManagerBusinessProfileDto;
}
