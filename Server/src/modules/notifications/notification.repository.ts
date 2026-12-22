import type { ClientSession, ObjectId } from "mongodb";
import { COLLECTIONS } from "../../config/collections.js";
import { getApplicationCollection } from "../../data/collection.js";
import type {
  MongoFilter,
  MongoSort,
  MongoUpdate,
} from "../../data/mongo-types.js";
import type { MongoPaginationOptions } from "../../data/pagination.js";
import type {
  NotificationDocument,
  NotificationInsertDocument,
  StoredNotificationDocument,
} from "./notification.types.js";

export interface NotificationRepoDeps {
  readonly session?: ClientSession;
}

export interface ListNotificationsQuery {
  readonly filter?: MongoFilter<NotificationDocument>;
  readonly sort?: MongoSort;
  readonly pagination: MongoPaginationOptions;
}

export interface MarkNotificationReadUpdate {
  readonly readState: "Read";
  readonly readAt: Date;
  readonly updatedAt: Date;
}

const DEFAULT_NOTIFICATION_SORT: MongoSort = { createdAt: -1, _id: -1 };

async function getNotificationsCollection() {
  return getApplicationCollection<NotificationDocument>(
    COLLECTIONS.notifications,
  );
}

function withSession(
  deps?: NotificationRepoDeps,
): { session: ClientSession } | Record<never, never> {
  return deps?.session ? { session: deps.session } : {};
}

export async function createNotification(
  input: NotificationInsertDocument,
  deps?: NotificationRepoDeps,
): Promise<StoredNotificationDocument> {
  const collection = await getNotificationsCollection();
  const document: NotificationInsertDocument & { _id?: ObjectId } = {
    ...input,
  };

  await collection.insertOne(document, withSession(deps));
  return document as StoredNotificationDocument;
}

export async function listNotifications(
  query: ListNotificationsQuery,
  deps?: NotificationRepoDeps,
): Promise<StoredNotificationDocument[]> {
  const collection = await getNotificationsCollection();

  return collection
    .find(query.filter ?? {}, {
      ...withSession(deps),
      sort: query.sort ?? DEFAULT_NOTIFICATION_SORT,
      skip: query.pagination.skip,
      limit: query.pagination.limit,
    })
    .toArray();
}

export async function countNotifications(
  filter: MongoFilter<NotificationDocument> = {},
  deps?: NotificationRepoDeps,
): Promise<number> {
  const collection = await getNotificationsCollection();

  return collection.countDocuments(filter, withSession(deps));
}

export async function markNotificationReadByIdForCustomer(
  notificationId: ObjectId,
  customerId: ObjectId,
  update: MarkNotificationReadUpdate,
  deps?: NotificationRepoDeps,
): Promise<StoredNotificationDocument | null> {
  const collection = await getNotificationsCollection();
  const updateDocument: MongoUpdate<NotificationDocument> = {
    $set: {
      readState: "Read",
      readAt: update.readAt,
      updatedAt: update.updatedAt,
    },
  };

  return collection.findOneAndUpdate(
    { _id: notificationId, customerId, readState: "Unread" },
    updateDocument,
    {
      ...withSession(deps),
      returnDocument: "after",
    },
  );
}