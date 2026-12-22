import type { ObjectId } from "mongodb";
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
} from "../../types/domain.js";

/** Only privileged access request role supported in MVP (`FR-CUS-011`). */
export const MANAGER_ACCESS_REQUEST_ROLES = ["Catering Manager"] as const;
export type ManagerAccessRequestedRole =
  (typeof MANAGER_ACCESS_REQUEST_ROLES)[number];

/** Confirmed status values for `managerAccessRequests.status`. */
export const MANAGER_ACCESS_REQUEST_STATUSES = [
  "Pending",
  "Approved",
  "Rejected",
] as const;
export type ManagerAccessRequestStatus =
  (typeof MANAGER_ACCESS_REQUEST_STATUSES)[number];

/** Admin decision metadata recorded when a request is reviewed. */
export interface ManagerAccessRequestReviewDocument {
  readonly decidedBy: ObjectId;
  readonly decidedAt: Date;
  /** Optional decision note; required criteria remain PENDING (SRS 8.3). */
  readonly note?: string;
}

/**
 * Reserved placeholder for `managerAccessRequests.extraFields`.
 * No additional form fields, documents, or criteria are approved yet (SRS 8.3).
 */
export type ManagerAccessRequestExtraFieldsDocument = Readonly<
  Record<string, unknown>
>;

/**
 * Persistence schema for the `managerAccessRequests` collection
 * (`docs/06-database-design.md` 6.2).
 *
 * `_id: ObjectId` is added on stored reads via `MongoStoredDocument` and
 * remains optional on inserts via `MongoInsertDocument`.
 */
export interface ManagerAccessRequestDocument extends AuditTimestampsDocument {
  readonly userId: ObjectId;
  readonly requestedRole: ManagerAccessRequestedRole;
  readonly status: ManagerAccessRequestStatus;
  readonly submittedAt: Date;
  readonly review?: ManagerAccessRequestReviewDocument;
  /** Reserved for fields approved after SRS 8.3 is resolved. */
  readonly extraFields?: ManagerAccessRequestExtraFieldsDocument;
}

/** Stored `managerAccessRequests` document returned by the MongoDB driver. */
export type StoredManagerAccessRequestDocument =
  MongoStoredDocument<ManagerAccessRequestDocument>;

/** Insert shape for `managerAccessRequests` before MongoDB assigns `_id`. */
export type ManagerAccessRequestInsertDocument =
  MongoInsertDocument<ManagerAccessRequestDocument>;

/** Typed collection handle alias for `managerAccessRequests`. */
export type ManagerAccessRequestCollection =
  MongoCollection<ManagerAccessRequestDocument>;

/** JSON-safe review metadata DTO (no raw BSON). */
export interface ManagerAccessRequestReviewDto {
  readonly decidedBy: EntityIdString;
  readonly decidedAt: IsoUtcDateString;
  readonly note?: string;
}

/**
 * JSON-safe `managerAccessRequests` DTO (`docs/06-database-design.md` 6.2).
 * Reserved `extraFields` is omitted until approved under SRS 8.3.
 */
export interface ManagerAccessRequestDto extends AuditTimestampsDto {
  readonly id: EntityIdString;
  readonly userId: EntityIdString;
  readonly requestedRole: ManagerAccessRequestedRole;
  readonly status: ManagerAccessRequestStatus;
  readonly submittedAt: IsoUtcDateString;
  readonly review?: ManagerAccessRequestReviewDto;
}
