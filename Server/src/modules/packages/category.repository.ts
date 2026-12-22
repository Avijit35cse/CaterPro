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
  CategoryDocument,
  CategoryInsertDocument,
  StoredCategoryDocument,
} from "./category.types.js";

export interface CategoryRepoDeps {
  readonly session?: ClientSession;
}

export interface ListCategoriesQuery {
  readonly filter?: MongoFilter<CategoryDocument>;
  readonly sort?: MongoSort;
  readonly pagination: MongoPaginationOptions;
}

export type CategoryUpdate = Partial<
  Pick<CategoryDocument, "name" | "description" | "imageOrIcon">
>;

const DEFAULT_CATEGORY_SORT: MongoSort = { createdAt: -1, _id: -1 };

async function getCategoriesCollection() {
  return getApplicationCollection<CategoryDocument>(COLLECTIONS.categories);
}

function withSession(deps?: CategoryRepoDeps): { session: ClientSession } | Record<never, never> {
  return deps?.session ? { session: deps.session } : {};
}

export async function createCategory(
  input: CategoryInsertDocument,
  deps?: CategoryRepoDeps,
): Promise<StoredCategoryDocument> {
  const collection = await getCategoriesCollection();
  const document: StoredCategoryDocument = {
    ...input,
    _id: input._id ?? new ObjectId(),
  };

  await collection.insertOne(document, withSession(deps));
  return document;
}

export async function findCategoryById(
  categoryId: ObjectId,
  deps?: CategoryRepoDeps,
): Promise<StoredCategoryDocument | null> {
  const collection = await getCategoriesCollection();

  return collection.findOne({ _id: categoryId }, withSession(deps));
}

export async function listCategories(
  query: ListCategoriesQuery,
  deps?: CategoryRepoDeps,
): Promise<StoredCategoryDocument[]> {
  const collection = await getCategoriesCollection();

  return collection
    .find(query.filter ?? {}, {
      ...withSession(deps),
      sort: query.sort ?? DEFAULT_CATEGORY_SORT,
      skip: query.pagination.skip,
      limit: query.pagination.limit,
    })
    .toArray();
}

export async function countCategories(
  filter: MongoFilter<CategoryDocument> = {},
  deps?: CategoryRepoDeps,
): Promise<number> {
  const collection = await getCategoriesCollection();

  return collection.countDocuments(filter, withSession(deps));
}

export async function updateCategoryById(
  categoryId: ObjectId,
  update: CategoryUpdate,
  updatedAt: Date,
  deps?: CategoryRepoDeps,
): Promise<StoredCategoryDocument | null> {
  const collection = await getCategoriesCollection();
  const updateDocument: MongoUpdate<CategoryDocument> = {
    $set: {
      ...update,
      updatedAt,
    },
  };

  return collection.findOneAndUpdate(
    { _id: categoryId },
    updateDocument,
    {
      ...withSession(deps),
      returnDocument: "after",
    },
  );
}

export async function deleteCategoryById(
  categoryId: ObjectId,
  deps?: CategoryRepoDeps,
): Promise<boolean> {
  const collection = await getCategoriesCollection();
  const result = await collection.deleteOne({ _id: categoryId }, withSession(deps));

  return result.deletedCount === 1;
}
