import { ObjectId, type ClientSession } from "mongodb";
import { COLLECTIONS } from "../../config/collections.js";
import { getApplicationCollection } from "../../data/collection.js";
import type {
  MongoFilter,
  MongoSort,
  MongoUpdate,
} from "../../data/mongo-types.js";
import type { MongoPaginationOptions } from "../../data/pagination.js";
import type {
  ManagerAccessRequestDocument,
  ManagerAccessRequestInsertDocument,
  ManagerAccessRequestReviewDocument,
  ManagerAccessRequestStatus,
  StoredManagerAccessRequestDocument,
} from "./manager-access-request.types.js";

export interface ManagerAccessRequestRepoDeps {
  readonly session?: ClientSession;
}

export interface ListManagerAccessRequestsQuery {
  readonly filter?: MongoFilter<ManagerAccessRequestDocument>;
  readonly sort?: MongoSort;
  readonly pagination: MongoPaginationOptions;
}

export type ManagerAccessRequestDecisionStatus = Extract<
  ManagerAccessRequestStatus,
  "Approved" | "Rejected"
>;

export interface DecidePendingManagerAccessRequestInput {
  readonly status: ManagerAccessRequestDecisionStatus;
  readonly review: Omit<ManagerAccessRequestReviewDocument, "note"> & {
    readonly note?: string;
  };
  readonly updatedAt: Date;
}

const DEFAULT_MANAGER_ACCESS_REQUEST_SORT: MongoSort = {
  submittedAt: -1,
  _id: -1,
};

async function getManagerAccessRequestsCollection() {
  return getApplicationCollection<ManagerAccessRequestDocument>(
    COLLECTIONS.managerAccessRequests,
  );
}

function withSession(
  deps?: ManagerAccessRequestRepoDeps,
): { session: ClientSession } | Record<never, never> {
  return deps?.session ? { session: deps.session } : {};
}

export async function createManagerAccessRequest(
  input: ManagerAccessRequestInsertDocument,
  deps?: ManagerAccessRequestRepoDeps,
): Promise<StoredManagerAccessRequestDocument> {
  const collection = await getManagerAccessRequestsCollection();
  const document: StoredManagerAccessRequestDocument = {
    ...input,
    _id: input._id ?? new ObjectId(),
  };

  await collection.insertOne(document, withSession(deps));
  return document;
}

export async function findManagerAccessRequestById(
  requestId: ObjectId,
  deps?: ManagerAccessRequestRepoDeps,
): Promise<StoredManagerAccessRequestDocument | null> {
  const collection = await getManagerAccessRequestsCollection();

  return collection.findOne({ _id: requestId }, withSession(deps));
}

export async function listManagerAccessRequests(
  query: ListManagerAccessRequestsQuery,
  deps?: ManagerAccessRequestRepoDeps,
): Promise<StoredManagerAccessRequestDocument[]> {
  const collection = await getManagerAccessRequestsCollection();

  return collection
    .find(query.filter ?? {}, {
      ...withSession(deps),
      sort: query.sort ?? DEFAULT_MANAGER_ACCESS_REQUEST_SORT,
      skip: query.pagination.skip,
      limit: query.pagination.limit,
    })
    .toArray();
}

export async function countManagerAccessRequests(
  filter: MongoFilter<ManagerAccessRequestDocument> = {},
  deps?: ManagerAccessRequestRepoDeps,
): Promise<number> {
  const collection = await getManagerAccessRequestsCollection();

  return collection.countDocuments(filter, withSession(deps));
}

export async function decidePendingManagerAccessRequestById(
  requestId: ObjectId,
  decision: DecidePendingManagerAccessRequestInput,
  deps?: ManagerAccessRequestRepoDeps,
): Promise<StoredManagerAccessRequestDocument | null> {
  const collection = await getManagerAccessRequestsCollection();
  const review: ManagerAccessRequestReviewDocument = {
    decidedBy: decision.review.decidedBy,
    decidedAt: decision.review.decidedAt,
    ...(decision.review.note !== undefined ? { note: decision.review.note } : {}),
  };

  const updateDocument: MongoUpdate<ManagerAccessRequestDocument> = {
    $set: {
      status: decision.status,
      review,
      updatedAt: decision.updatedAt,
    },
  };

  return collection.findOneAndUpdate(
    { _id: requestId, status: "Pending" },
    updateDocument,
    {
      ...withSession(deps),
      returnDocument: "after",
    },
  );
}