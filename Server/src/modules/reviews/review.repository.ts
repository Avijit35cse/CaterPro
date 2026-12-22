import type { ClientSession, ObjectId } from "mongodb";
import { COLLECTIONS } from "../../config/collections.js";
import { getApplicationCollection } from "../../data/collection.js";
import type {
  ReviewDocument,
  ReviewInsertDocument,
  StoredReviewDocument,
} from "./review.types.js";

export interface ReviewRepoDeps {
  readonly session?: ClientSession;
}

async function getReviewsCollection() {
  return getApplicationCollection<ReviewDocument>(COLLECTIONS.reviews);
}

function withSession(
  deps?: ReviewRepoDeps,
): { session: ClientSession } | Record<never, never> {
  return deps?.session ? { session: deps.session } : {};
}

export async function createReview(
  input: ReviewInsertDocument,
  deps?: ReviewRepoDeps,
): Promise<StoredReviewDocument> {
  const collection = await getReviewsCollection();
  const document: ReviewInsertDocument & { _id?: ObjectId } = { ...input };

  await collection.insertOne(document, withSession(deps));
  return document as StoredReviewDocument;
}