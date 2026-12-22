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
  BookingDocument,
  BookingInsertDocument,
  BookingStatusHistoryEntryDocument,
  BookingVerifiedPaymentDocument,
  EventProgress,
  EventProgressHistoryEntryDocument,
  StoredBookingDocument,
} from "./booking.types.js";

export interface BookingRepoDeps {
  readonly session?: ClientSession;
}

export interface ListBookingsQuery {
  readonly filter?: MongoFilter<BookingDocument>;
  readonly sort?: MongoSort;
  readonly pagination: MongoPaginationOptions;
}

export interface CancelPendingBookingUpdate {
  readonly bookingStatus: "Cancelled";
  readonly eventProgress: "Not Applicable";
  readonly updatedAt: Date;
  readonly bookingStatusHistoryEntry?: BookingStatusHistoryEntryDocument;
}

export type DecidePendingBookingUpdate =
  | {
      readonly bookingStatus: "Confirmed";
      readonly eventProgress: "Not Started";
      readonly updatedAt: Date;
      readonly bookingStatusHistoryEntry?: BookingStatusHistoryEntryDocument;
    }
  | {
      readonly bookingStatus: "Rejected";
      readonly eventProgress: "Not Applicable";
      readonly updatedAt: Date;
      readonly bookingStatusHistoryEntry?: BookingStatusHistoryEntryDocument;
    };

export interface UpdateConfirmedBookingEventProgressUpdate {
  readonly eventProgress: Extract<
    EventProgress,
    "Preparation" | "In Progress" | "Completed"
  >;
  readonly updatedAt: Date;
  readonly eventProgressHistoryEntry?: EventProgressHistoryEntryDocument;
}

export interface MarkBookingPaidByVerifiedAttemptUpdate {
  readonly verifiedPayment: BookingVerifiedPaymentDocument;
  readonly bookingPaymentOutcome: "Paid";
  readonly updatedAt: Date;
}

const DEFAULT_BOOKING_SORT: MongoSort = { createdAt: -1, _id: -1 };

async function getBookingsCollection() {
  return getApplicationCollection<BookingDocument>(COLLECTIONS.bookings);
}

function withSession(
  deps?: BookingRepoDeps,
): { session: ClientSession } | Record<never, never> {
  return deps?.session ? { session: deps.session } : {};
}

export async function createBooking(
  input: BookingInsertDocument,
  deps?: BookingRepoDeps,
): Promise<StoredBookingDocument> {
  const collection = await getBookingsCollection();
  const document: BookingInsertDocument & { _id?: ObjectId } = { ...input };

  await collection.insertOne(document, withSession(deps));
  return document as StoredBookingDocument;
}

export async function findBookingById(
  bookingId: ObjectId,
  deps?: BookingRepoDeps,
): Promise<StoredBookingDocument | null> {
  const collection = await getBookingsCollection();

  return collection.findOne({ _id: bookingId }, withSession(deps));
}

export async function findBookingByIdForCustomer(
  bookingId: ObjectId,
  customerId: ObjectId,
  deps?: BookingRepoDeps,
): Promise<StoredBookingDocument | null> {
  const collection = await getBookingsCollection();

  return collection.findOne(
    { _id: bookingId, customerId },
    withSession(deps),
  );
}

export async function findBookingByIdForManager(
  bookingId: ObjectId,
  managerId: ObjectId,
  deps?: BookingRepoDeps,
): Promise<StoredBookingDocument | null> {
  const collection = await getBookingsCollection();

  return collection.findOne(
    { _id: bookingId, managerId },
    withSession(deps),
  );
}

export async function listBookings(
  query: ListBookingsQuery,
  deps?: BookingRepoDeps,
): Promise<StoredBookingDocument[]> {
  const collection = await getBookingsCollection();

  return collection
    .find(query.filter ?? {}, {
      ...withSession(deps),
      sort: query.sort ?? DEFAULT_BOOKING_SORT,
      skip: query.pagination.skip,
      limit: query.pagination.limit,
    })
    .toArray();
}

export async function countBookings(
  filter: MongoFilter<BookingDocument> = {},
  deps?: BookingRepoDeps,
): Promise<number> {
  const collection = await getBookingsCollection();

  return collection.countDocuments(filter, withSession(deps));
}

export async function countBookingsByPackageId(
  packageId: ObjectId,
  deps?: BookingRepoDeps,
): Promise<number> {
  const collection = await getBookingsCollection();

  return collection.countDocuments({ packageId }, withSession(deps));
}

export async function cancelPendingBookingByIdForCustomer(
  bookingId: ObjectId,
  customerId: ObjectId,
  update: CancelPendingBookingUpdate,
  deps?: BookingRepoDeps,
): Promise<StoredBookingDocument | null> {
  const collection = await getBookingsCollection();
  const updateDocument: MongoUpdate<BookingDocument> = {
    $set: {
      bookingStatus: update.bookingStatus,
      eventProgress: update.eventProgress,
      updatedAt: update.updatedAt,
    },
    ...(update.bookingStatusHistoryEntry !== undefined
      ? { $push: { bookingStatusHistory: update.bookingStatusHistoryEntry } }
      : {}),
  };

  return collection.findOneAndUpdate(
    { _id: bookingId, customerId, bookingStatus: "Pending" },
    updateDocument,
    {
      ...withSession(deps),
      returnDocument: "after",
    },
  );
}

export async function decidePendingBookingByIdForManager(
  bookingId: ObjectId,
  managerId: ObjectId,
  update: DecidePendingBookingUpdate,
  deps?: BookingRepoDeps,
): Promise<StoredBookingDocument | null> {
  const collection = await getBookingsCollection();
  const updateDocument: MongoUpdate<BookingDocument> = {
    $set: {
      bookingStatus: update.bookingStatus,
      eventProgress: update.eventProgress,
      updatedAt: update.updatedAt,
    },
    ...(update.bookingStatusHistoryEntry !== undefined
      ? { $push: { bookingStatusHistory: update.bookingStatusHistoryEntry } }
      : {}),
  };

  return collection.findOneAndUpdate(
    { _id: bookingId, managerId, bookingStatus: "Pending" },
    updateDocument,
    {
      ...withSession(deps),
      returnDocument: "after",
    },
  );
}

export async function updateConfirmedBookingEventProgressByIdForManager(
  bookingId: ObjectId,
  managerId: ObjectId,
  expectedEventProgress: Extract<
    EventProgress,
    "Not Started" | "Preparation" | "In Progress"
  >,
  update: UpdateConfirmedBookingEventProgressUpdate,
  deps?: BookingRepoDeps,
): Promise<StoredBookingDocument | null> {
  const collection = await getBookingsCollection();
  const updateDocument: MongoUpdate<BookingDocument> = {
    $set: {
      eventProgress: update.eventProgress,
      updatedAt: update.updatedAt,
    },
    ...(update.eventProgressHistoryEntry !== undefined
      ? { $push: { eventProgressHistory: update.eventProgressHistoryEntry } }
      : {}),
  };

  return collection.findOneAndUpdate(
    {
      _id: bookingId,
      managerId,
      bookingStatus: "Confirmed",
      eventProgress: expectedEventProgress,
    },
    updateDocument,
    {
      ...withSession(deps),
      returnDocument: "after",
    },
  );
}

export async function markBookingPaidByVerifiedAttempt(
  bookingId: ObjectId,
  update: MarkBookingPaidByVerifiedAttemptUpdate,
  deps?: BookingRepoDeps,
): Promise<StoredBookingDocument | null> {
  const collection = await getBookingsCollection();
  const updateDocument: MongoUpdate<BookingDocument> = {
    $set: {
      verifiedPayment: update.verifiedPayment,
      bookingPaymentOutcome: update.bookingPaymentOutcome,
      updatedAt: update.updatedAt,
    },
  };

  return collection.findOneAndUpdate(
    {
      _id: bookingId,
      bookingStatus: "Confirmed",
      eventProgress: "Completed",
      bookingPaymentOutcome: "Awaiting Payment",
      verifiedPayment: { $exists: false },
    },
    updateDocument,
    {
      ...withSession(deps),
      returnDocument: "after",
    },
  );
}