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
 * Persistence schema for the `categories` collection (`docs/06-database-design.md` 6.3).
 * Category name uniqueness is not confirmed and is not enforced by a unique index.
 *
 * `_id: ObjectId` is added on stored reads via `MongoStoredDocument` and
 * remains optional on inserts via `MongoInsertDocument`.
 */
export interface CategoryDocument extends AuditTimestampsDocument {
  readonly name: string;
  readonly description?: string;
  readonly imageOrIcon?: string;
}

/** Stored `categories` document returned by the MongoDB driver. */
export type StoredCategoryDocument = MongoStoredDocument<CategoryDocument>;

/** Insert shape for `categories` before MongoDB assigns `_id`. */
export type CategoryInsertDocument = MongoInsertDocument<CategoryDocument>;

/** Typed collection handle alias for `categories`. */
export type CategoryCollection = MongoCollection<CategoryDocument>;

/**
 * Public category DTO without Admin-only audit timestamps
 * (`GET /api/v1/categories` in `docs/07-api-documentation.md` 5.1).
 */
export interface PublicCategoryDto {
  readonly id: EntityIdString;
  readonly name: string;
  readonly description?: string;
  readonly imageOrIcon?: string;
}

/** Full JSON-safe category DTO (no raw BSON). */
export interface CategoryDto extends PublicCategoryDto, AuditTimestampsDto {}
