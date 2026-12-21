import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { MongoClient, type Db } from "mongodb";

const DATABASE_NAME = "CaterPro";
const ENV_FILE_NAME = ".env";

// Resolve Server/.env relative to this module so loading works whether the process
// is started from the repository root (npm workspaces) or from the Server directory.
const configDirectory = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(configDirectory, "../../.env");

let envLoaded = false;
let client: MongoClient | null = null;
let clientPromise: Promise<MongoClient> | null = null;

function loadEnvironment(): void {
  if (envLoaded) {
    return;
  }

  const result = dotenv.config({ path: envPath, override: false, quiet: true });

  // A missing Server/.env is not fatal if the process environment already provides
  // the required variables (for example in deployment). Any other load error is.
  if (result.error) {
    const error = result.error as NodeJS.ErrnoException;
    if (error.code !== "ENOENT" || !process.env.MONGODB_URI) {
      throw new Error(`Failed to load environment variables from ${ENV_FILE_NAME}.`);
    }
  }

  envLoaded = true;
}

function getMongoUri(): string {
  loadEnvironment();

  const mongoUri = process.env.MONGODB_URI;
  if (typeof mongoUri !== "string" || mongoUri.trim().length === 0) {
    throw new Error("MONGODB_URI environment variable is required.");
  }

  return mongoUri;
}

export async function connectToDatabase(): Promise<MongoClient> {
  if (client) {
    return client;
  }

  if (clientPromise) {
    return clientPromise;
  }

  const mongoUri = getMongoUri();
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
