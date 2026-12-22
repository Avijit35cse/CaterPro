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
  ManagerBusinessProfileDocument,
  StoredUserDocument,
  UserDocument,
  UserInsertDocument,
  UserProfileDocument,
  UserRole,
} from "./user.types.js";

export interface UserRepoDeps {
  readonly session?: ClientSession;
}

export interface ListUsersQuery {
  readonly filter?: MongoFilter<UserDocument>;
  readonly sort?: MongoSort;
  readonly pagination: MongoPaginationOptions;
}

export interface UserProfileUpdate {
  readonly name?: string;
  readonly profile?: UserProfileDocument;
  readonly businessProfile?: ManagerBusinessProfileDocument;
}

const DEFAULT_USER_SORT: MongoSort = { createdAt: -1, _id: -1 };

async function getUsersCollection() {
  return getApplicationCollection<UserDocument>(COLLECTIONS.users);
}

function withSession(deps?: UserRepoDeps): { session: ClientSession } | Record<never, never> {
  return deps?.session ? { session: deps.session } : {};
}

export async function createUser(
  input: UserInsertDocument,
  deps?: UserRepoDeps,
): Promise<StoredUserDocument> {
  const collection = await getUsersCollection();
  const document: StoredUserDocument = {
    ...input,
    _id: input._id ?? new ObjectId(),
  };

  await collection.insertOne(document, withSession(deps));
  return document;
}

export async function findUserById(
  userId: ObjectId,
  deps?: UserRepoDeps,
): Promise<StoredUserDocument | null> {
  const collection = await getUsersCollection();

  return collection.findOne({ _id: userId }, withSession(deps));
}

export async function findUserByEmail(
  email: string,
  deps?: UserRepoDeps,
): Promise<StoredUserDocument | null> {
  const collection = await getUsersCollection();

  return collection.findOne({ email }, withSession(deps));
}

export async function listUsers(
  query: ListUsersQuery,
  deps?: UserRepoDeps,
): Promise<StoredUserDocument[]> {
  const collection = await getUsersCollection();

  return collection
    .find(query.filter ?? {}, {
      ...withSession(deps),
      sort: query.sort ?? DEFAULT_USER_SORT,
      skip: query.pagination.skip,
      limit: query.pagination.limit,
    })
    .toArray();
}

export async function countUsers(
  filter: MongoFilter<UserDocument> = {},
  deps?: UserRepoDeps,
): Promise<number> {
  const collection = await getUsersCollection();

  return collection.countDocuments(filter, withSession(deps));
}

export async function updateProfileById(
  userId: ObjectId,
  update: UserProfileUpdate,
  updatedAt: Date,
  deps?: UserRepoDeps,
): Promise<StoredUserDocument | null> {
  const collection = await getUsersCollection();
  const updateDocument: MongoUpdate<UserDocument> = {
    $set: {
      updatedAt,
      ...(update.name !== undefined ? { name: update.name } : {}),
      ...(update.profile !== undefined ? { profile: update.profile } : {}),
      ...(update.businessProfile !== undefined
        ? { businessProfile: update.businessProfile }
        : {}),
    },
  };

  return collection.findOneAndUpdate(
    { _id: userId },
    updateDocument,
    {
      ...withSession(deps),
      returnDocument: "after",
    },
  );
}

export async function setRoleById(
  userId: ObjectId,
  role: UserRole,
  updatedAt: Date,
  deps?: UserRepoDeps,
): Promise<StoredUserDocument | null> {
  const collection = await getUsersCollection();
  const updateDocument: MongoUpdate<UserDocument> = {
    $set: {
      role,
      updatedAt,
    },
  };

  return collection.findOneAndUpdate(
    { _id: userId },
    updateDocument,
    {
      ...withSession(deps),
      returnDocument: "after",
    },
  );
}