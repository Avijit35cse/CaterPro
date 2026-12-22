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

/**
 * Confirmed MVP in-app notification event types (`BR-NOTIF-001`).
 * Intentionally excludes any quotation notification event type (SRS 8.1, 8.8).
 */
export const NOTIFICATION_EVENT_TYPES = [
  "Booking Submitted",
  "Booking Accepted",
  "Booking Rejected",
  "Event Progress Updated",
  "Payment Successful",
] as const;
export type NotificationEventType = (typeof NOTIFICATION_EVENT_TYPES)[number];

/** Confirmed `notifications.readState` values (`BR-NOTIF-002`). */
export const NOTIFICATION_READ_STATES = ["Unread", "Read"] as const;
export type NotificationReadState = (typeof NOTIFICATION_READ_STATES)[number];

/** Optional related resource references stored on `notifications.context`. */
export interface NotificationContextDocument {
  readonly bookingId?: ObjectId;
  readonly paymentAttemptId?: ObjectId;
}

/**
 * Persistence schema for the `notifications` collection
 * (`docs/06-database-design.md` 6.8).
 *
 * `_id: ObjectId` is added on stored reads via `MongoStoredDocument` and
 * remains optional on inserts via `MongoInsertDocument`.
 */
export interface NotificationDocument extends AuditTimestampsDocument {
  readonly customerId: ObjectId;
  readonly eventType: NotificationEventType;
  readonly message: string;
  readonly readState: NotificationReadState;
  readonly readAt?: Date;
  readonly context?: NotificationContextDocument;
}

/** Stored `notifications` document returned by the MongoDB driver. */
export type StoredNotificationDocument =
  MongoStoredDocument<NotificationDocument>;

/** Insert shape for `notifications` before MongoDB assigns `_id`. */
export type NotificationInsertDocument =
  MongoInsertDocument<NotificationDocument>;

/** Typed collection handle alias for `notifications`. */
export type NotificationCollection = MongoCollection<NotificationDocument>;

/** JSON-safe notification context DTO (no raw BSON). */
export interface NotificationContextDto {
  readonly bookingId?: EntityIdString;
  readonly paymentAttemptId?: EntityIdString;
}

/** JSON-safe `notifications` DTO (`docs/06-database-design.md` 6.8). */
export interface NotificationDto extends AuditTimestampsDto {
  readonly id: EntityIdString;
  readonly customerId: EntityIdString;
  readonly eventType: NotificationEventType;
  readonly message: string;
  readonly readState: NotificationReadState;
  readonly readAt?: IsoUtcDateString;
  readonly context?: NotificationContextDto;
}
