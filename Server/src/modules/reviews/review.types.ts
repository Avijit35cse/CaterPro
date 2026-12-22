import type { Int32, ObjectId } from "mongodb";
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

/** Confirmed integer star-rating range (`BR-REV-002`). */
export type ReviewRating = 1 | 2 | 3 | 4 | 5;

/**
 * Persistence schema for the `reviews` collection (`docs/06-database-design.md` 6.7).
 *
 * `_id: ObjectId` is added on stored reads via `MongoStoredDocument` and
 * remains optional on inserts via `MongoInsertDocument`.
 *
 * PENDING fields intentionally omitted (BSON type "Not defined" in Database Design 6.7):
 * - `moderationOrVisibility`: Edit, delete, moderation, visibility, and public
 *   testimonial rules remain PENDING (BR-REV-005, SRS 8.7).
 */
export interface ReviewDocument extends AuditTimestampsDocument {
  readonly bookingId: ObjectId;
  readonly customerId: ObjectId;
  readonly packageId?: ObjectId;
  readonly managerId?: ObjectId;
  readonly rating: Int32;
  readonly text?: string;
}

/** Stored `reviews` document returned by the MongoDB driver. */
export type StoredReviewDocument = MongoStoredDocument<ReviewDocument>;

/** Insert shape for `reviews` before MongoDB assigns `_id`. */
export type ReviewInsertDocument = MongoInsertDocument<ReviewDocument>;

/** Typed collection handle alias for `reviews`. */
export type ReviewCollection = MongoCollection<ReviewDocument>;

/**
 * JSON-safe `reviews` DTO (`docs/06-database-design.md` 6.7).
 * Reviews are customer feedback and do not include testimonial publication fields.
 */
export interface ReviewDto extends AuditTimestampsDto {
  readonly id: EntityIdString;
  readonly bookingId: EntityIdString;
  readonly customerId: EntityIdString;
  readonly packageId?: EntityIdString;
  readonly managerId?: EntityIdString;
  readonly rating: ReviewRating;
  readonly text?: string;
}
