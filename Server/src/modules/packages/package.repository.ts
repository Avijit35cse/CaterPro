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
  PackageDocument,
  PackageInsertDocument,
  StoredPackageDocument,
} from "./package.types.js";

export interface PackageRepoDeps {
  readonly session?: ClientSession;
}

export interface ListPackagesQuery {
  readonly filter?: MongoFilter<PackageDocument>;
  readonly sort?: MongoSort;
  readonly pagination: MongoPaginationOptions;
}

export type PackageUpdate = Partial<
  Pick<
    PackageDocument,
    | "categoryId"
    | "name"
    | "shortDescription"
    | "description"
    | "images"
    | "pricePerPerson"
    | "minimumGuestCount"
    | "menuItems"
    | "additionalInformation"
    | "isFeatured"
  >
>;

const DEFAULT_PACKAGE_SORT: MongoSort = { updatedAt: -1, _id: -1 };

async function getPackagesCollection() {
  return getApplicationCollection<PackageDocument>(COLLECTIONS.packages);
}

function withSession(
  deps?: PackageRepoDeps,
): { session: ClientSession } | Record<never, never> {
  return deps?.session ? { session: deps.session } : {};
}

export async function createPackage(
  input: PackageInsertDocument,
  deps?: PackageRepoDeps,
): Promise<StoredPackageDocument> {
  const collection = await getPackagesCollection();
  const document: PackageInsertDocument & { _id?: ObjectId } = { ...input };

  await collection.insertOne(document, withSession(deps));
  return document as StoredPackageDocument;
}

export async function findPackageById(
  packageId: ObjectId,
  deps?: PackageRepoDeps,
): Promise<StoredPackageDocument | null> {
  const collection = await getPackagesCollection();

  return collection.findOne({ _id: packageId }, withSession(deps));
}

export async function findPackageByIdForManager(
  packageId: ObjectId,
  managerId: ObjectId,
  deps?: PackageRepoDeps,
): Promise<StoredPackageDocument | null> {
  const collection = await getPackagesCollection();

  return collection.findOne({ _id: packageId, managerId }, withSession(deps));
}

export async function listPackages(
  query: ListPackagesQuery,
  deps?: PackageRepoDeps,
): Promise<StoredPackageDocument[]> {
  const collection = await getPackagesCollection();

  return collection
    .find(query.filter ?? {}, {
      ...withSession(deps),
      sort: query.sort ?? DEFAULT_PACKAGE_SORT,
      skip: query.pagination.skip,
      limit: query.pagination.limit,
    })
    .toArray();
}

export async function countPackages(
  filter: MongoFilter<PackageDocument> = {},
  deps?: PackageRepoDeps,
): Promise<number> {
  const collection = await getPackagesCollection();

  return collection.countDocuments(filter, withSession(deps));
}

export async function updatePackageById(
  packageId: ObjectId,
  update: PackageUpdate,
  updatedAt: Date,
  deps?: PackageRepoDeps,
): Promise<StoredPackageDocument | null> {
  const collection = await getPackagesCollection();
  const updateDocument: MongoUpdate<PackageDocument> = {
    $set: {
      updatedAt,
      ...(update.categoryId !== undefined ? { categoryId: update.categoryId } : {}),
      ...(update.name !== undefined ? { name: update.name } : {}),
      ...(update.shortDescription !== undefined
        ? { shortDescription: update.shortDescription }
        : {}),
      ...(update.description !== undefined ? { description: update.description } : {}),
      ...(update.images !== undefined ? { images: update.images } : {}),
      ...(update.pricePerPerson !== undefined
        ? { pricePerPerson: update.pricePerPerson }
        : {}),
      ...(update.minimumGuestCount !== undefined
        ? { minimumGuestCount: update.minimumGuestCount }
        : {}),
      ...(update.menuItems !== undefined ? { menuItems: update.menuItems } : {}),
      ...(update.additionalInformation !== undefined
        ? { additionalInformation: update.additionalInformation }
        : {}),
      ...(update.isFeatured !== undefined ? { isFeatured: update.isFeatured } : {}),
    },
  };

  return collection.findOneAndUpdate({ _id: packageId }, updateDocument, {
    ...withSession(deps),
    returnDocument: "after",
  });
}

export async function updatePackageByIdForManager(
  packageId: ObjectId,
  managerId: ObjectId,
  update: PackageUpdate,
  updatedAt: Date,
  deps?: PackageRepoDeps,
): Promise<StoredPackageDocument | null> {
  const collection = await getPackagesCollection();
  const updateDocument: MongoUpdate<PackageDocument> = {
    $set: {
      updatedAt,
      ...(update.categoryId !== undefined ? { categoryId: update.categoryId } : {}),
      ...(update.name !== undefined ? { name: update.name } : {}),
      ...(update.shortDescription !== undefined
        ? { shortDescription: update.shortDescription }
        : {}),
      ...(update.description !== undefined ? { description: update.description } : {}),
      ...(update.images !== undefined ? { images: update.images } : {}),
      ...(update.pricePerPerson !== undefined
        ? { pricePerPerson: update.pricePerPerson }
        : {}),
      ...(update.minimumGuestCount !== undefined
        ? { minimumGuestCount: update.minimumGuestCount }
        : {}),
      ...(update.menuItems !== undefined ? { menuItems: update.menuItems } : {}),
      ...(update.additionalInformation !== undefined
        ? { additionalInformation: update.additionalInformation }
        : {}),
      ...(update.isFeatured !== undefined ? { isFeatured: update.isFeatured } : {}),
    },
  };

  return collection.findOneAndUpdate(
    { _id: packageId, managerId },
    updateDocument,
    {
      ...withSession(deps),
      returnDocument: "after",
    },
  );
}

export async function deletePackageById(
  packageId: ObjectId,
  deps?: PackageRepoDeps,
): Promise<boolean> {
  const collection = await getPackagesCollection();
  const result = await collection.deleteOne({ _id: packageId }, withSession(deps));

  return result.deletedCount === 1;
}

export async function deletePackageByIdForManager(
  packageId: ObjectId,
  managerId: ObjectId,
  deps?: PackageRepoDeps,
): Promise<boolean> {
  const collection = await getPackagesCollection();
  const result = await collection.deleteOne(
    { _id: packageId, managerId },
    withSession(deps),
  );

  return result.deletedCount === 1;
}