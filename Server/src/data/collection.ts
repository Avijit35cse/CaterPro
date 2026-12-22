import type { ApplicationCollectionName } from "../config/collections.js";
import { getDatabase } from "../config/database.js";
import type { MongoCollection, MongoDocumentSchema } from "./mongo-types.js";

/**
 * Returns a typed handle to one of the eight approved CaterPro collections.
 *
 * This accessor reuses the shared connection lifecycle in `config/database.ts`;
 * it does not connect, close, or create another MongoDB connection. Domain
 * modules define their own document shapes and decide which repository methods
 * use this handle. Better Auth-owned collections are intentionally excluded by
 * `ApplicationCollectionName`.
 */
export async function getApplicationCollection<TSchema extends MongoDocumentSchema>(
  name: ApplicationCollectionName,
): Promise<MongoCollection<TSchema>> {
  const database = await getDatabase();
  return database.collection<TSchema>(name);
}
