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
  PaymentAttemptDocument,
  PaymentAttemptInsertDocument,
  PaymentVerificationDocument,
  PaymentVerificationEventDocument,
  StoredPaymentAttemptDocument,
} from "./payment-attempt.types.js";

export interface PaymentAttemptRepoDeps {
  readonly session?: ClientSession;
}

export interface ListPaymentAttemptsQuery {
  readonly filter?: MongoFilter<PaymentAttemptDocument>;
  readonly sort?: MongoSort;
  readonly pagination: MongoPaginationOptions;
}

export interface MarkPendingPaymentAttemptPaidUpdate {
  readonly verifiedAt: Date;
  readonly updatedAt: Date;
  readonly verification?: PaymentVerificationDocument;
  readonly stripeIdentifier?: string;
  readonly paymentMethod?: string;
  readonly verificationEvent?: PaymentVerificationEventDocument;
}

export interface MarkPendingPaymentAttemptFailedUpdate {
  readonly failedAt: Date;
  readonly updatedAt: Date;
  readonly verification?: PaymentVerificationDocument;
  readonly verificationEvent?: PaymentVerificationEventDocument;
}

const DEFAULT_PAYMENT_ATTEMPT_SORT: MongoSort = { createdAt: -1, _id: -1 };

async function getPaymentAttemptsCollection() {
  return getApplicationCollection<PaymentAttemptDocument>(
    COLLECTIONS.paymentAttempts,
  );
}

function withSession(
  deps?: PaymentAttemptRepoDeps,
): { session: ClientSession } | Record<never, never> {
  return deps?.session ? { session: deps.session } : {};
}

export async function createPaymentAttempt(
  input: PaymentAttemptInsertDocument,
  deps?: PaymentAttemptRepoDeps,
): Promise<StoredPaymentAttemptDocument> {
  const collection = await getPaymentAttemptsCollection();
  const document: PaymentAttemptInsertDocument & { _id?: ObjectId } = {
    ...input,
  };

  await collection.insertOne(document, withSession(deps));
  return document as StoredPaymentAttemptDocument;
}

export async function findPaymentAttemptById(
  attemptId: ObjectId,
  deps?: PaymentAttemptRepoDeps,
): Promise<StoredPaymentAttemptDocument | null> {
  const collection = await getPaymentAttemptsCollection();

  return collection.findOne({ _id: attemptId }, withSession(deps));
}

export async function findPaymentAttemptByInternalTransactionId(
  internalTransactionId: string,
  deps?: PaymentAttemptRepoDeps,
): Promise<StoredPaymentAttemptDocument | null> {
  const collection = await getPaymentAttemptsCollection();

  return collection.findOne({ internalTransactionId }, withSession(deps));
}

export async function findPaymentAttemptByIdForCustomer(
  attemptId: ObjectId,
  customerId: ObjectId,
  deps?: PaymentAttemptRepoDeps,
): Promise<StoredPaymentAttemptDocument | null> {
  const collection = await getPaymentAttemptsCollection();

  return collection.findOne(
    { _id: attemptId, customerId },
    withSession(deps),
  );
}

export async function listPaymentAttempts(
  query: ListPaymentAttemptsQuery,
  deps?: PaymentAttemptRepoDeps,
): Promise<StoredPaymentAttemptDocument[]> {
  const collection = await getPaymentAttemptsCollection();

  return collection
    .find(query.filter ?? {}, {
      ...withSession(deps),
      sort: query.sort ?? DEFAULT_PAYMENT_ATTEMPT_SORT,
      skip: query.pagination.skip,
      limit: query.pagination.limit,
    })
    .toArray();
}

export async function countPaymentAttempts(
  filter: MongoFilter<PaymentAttemptDocument> = {},
  deps?: PaymentAttemptRepoDeps,
): Promise<number> {
  const collection = await getPaymentAttemptsCollection();

  return collection.countDocuments(filter, withSession(deps));
}

export async function markPendingPaymentAttemptPaidById(
  attemptId: ObjectId,
  update: MarkPendingPaymentAttemptPaidUpdate,
  deps?: PaymentAttemptRepoDeps,
): Promise<StoredPaymentAttemptDocument | null> {
  const collection = await getPaymentAttemptsCollection();
  const updateDocument: MongoUpdate<PaymentAttemptDocument> = {
    $set: {
      attemptStatus: "Paid",
      verifiedAt: update.verifiedAt,
      updatedAt: update.updatedAt,
      ...(update.verification !== undefined
        ? { verification: update.verification }
        : {}),
      ...(update.stripeIdentifier !== undefined
        ? { stripeIdentifier: update.stripeIdentifier }
        : {}),
      ...(update.paymentMethod !== undefined
        ? { paymentMethod: update.paymentMethod }
        : {}),
    },
    ...(update.verificationEvent !== undefined
      ? { $push: { verificationEvents: update.verificationEvent } }
      : {}),
  };

  return collection.findOneAndUpdate(
    { _id: attemptId, attemptStatus: "Pending" },
    updateDocument,
    {
      ...withSession(deps),
      returnDocument: "after",
    },
  );
}

export async function markPendingPaymentAttemptFailedById(
  attemptId: ObjectId,
  update: MarkPendingPaymentAttemptFailedUpdate,
  deps?: PaymentAttemptRepoDeps,
): Promise<StoredPaymentAttemptDocument | null> {
  const collection = await getPaymentAttemptsCollection();
  const updateDocument: MongoUpdate<PaymentAttemptDocument> = {
    $set: {
      attemptStatus: "Failed",
      failedAt: update.failedAt,
      updatedAt: update.updatedAt,
      ...(update.verification !== undefined
        ? { verification: update.verification }
        : {}),
    },
    ...(update.verificationEvent !== undefined
      ? { $push: { verificationEvents: update.verificationEvent } }
      : {}),
  };

  return collection.findOneAndUpdate(
    { _id: attemptId, attemptStatus: "Pending" },
    updateDocument,
    {
      ...withSession(deps),
      returnDocument: "after",
    },
  );
}