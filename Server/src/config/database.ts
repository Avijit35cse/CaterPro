import { MongoClient, type Db } from "mongodb";
import { getEnvironment } from "./env.js";

const DATABASE_NAME = "CaterPro";

let client: MongoClient | null = null;
let clientPromise: Promise<MongoClient> | null = null;

export async function connectToDatabase(): Promise<MongoClient> {
  if (client) {
    return client;
  }

  if (clientPromise) {
    return clientPromise;
  }

  const { mongoUri } = getEnvironment();
  const newClient = new MongoClient(mongoUri);
  const connectionPromise = newClient.connect().then(
    (connectedClient) => {
      // Only store the client when this connection attempt is still the active one.
      if (clientPromise === connectionPromise) {
        client = connectedClient;
      }

      return connectedClient;
    },
    async () => {
      if (clientPromise === connectionPromise) {
        client = null;
        clientPromise = null;
      }

      // Close the failed client to avoid leaking sockets; do not expose the URI,
      // credentials, or driver error details.
      await newClient.close().catch(() => undefined);

      throw new Error("Failed to connect to MongoDB.");
    },
  );

  clientPromise = connectionPromise;
  return connectionPromise;
}

export async function getDatabase(): Promise<Db> {
  const connectedClient = await connectToDatabase();
  return connectedClient.db(DATABASE_NAME);
}

export async function closeDatabaseConnection(): Promise<void> {
  const pendingConnection = clientPromise;
  const activeClient = client;

  // Clear shared state before awaiting so new connection attempts do not reuse
  // a client that is being closed, and in-flight connects cannot repopulate stale state.
  client = null;
  clientPromise = null;

  const connectedClient =
    activeClient ?? (pendingConnection ? await pendingConnection.catch(() => null) : null);

  if (connectedClient) {
    await connectedClient.close();
  }
}

export function getMongoClient(): MongoClient | null {
  return client;
}
