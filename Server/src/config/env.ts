import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const DEFAULT_PORT = 5000;
const ENV_FILE_NAME = ".env";
const MIN_PORT = 1;
const MAX_PORT = 65535;

// Resolve Server/.env relative to this module so loading works whether the process
// is started from the repository root (npm workspaces) or from the Server directory.
const configDirectory = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(configDirectory, "../../.env");

export class EnvironmentConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EnvironmentConfigurationError";
  }
}

export interface ServerEnvironment {
  port: number;
  mongoUri: string;
}

let cachedEnvironment: ServerEnvironment | null = null;

function loadEnvironmentFile(): void {
  const result = dotenv.config({ path: envPath, override: false, quiet: true });

  // A missing Server/.env is not fatal if the process environment already provides
  // the required variables (for example in deployment). Any other load error is.
  if (result.error) {
    const error = result.error as NodeJS.ErrnoException;
    if (error.code !== "ENOENT" || !process.env.MONGODB_URI) {
      throw new EnvironmentConfigurationError(
        `Failed to load environment variables from ${ENV_FILE_NAME}.`,
      );
    }
  }
}

function parsePort(): number {
  const rawPort = process.env.PORT;
  if (rawPort === undefined || rawPort.trim().length === 0) {
    return DEFAULT_PORT;
  }

  const trimmedPort = rawPort.trim();
  const invalidPortMessage = "PORT environment variable must be an integer between 1 and 65535.";

  if (!/^\d+$/.test(trimmedPort)) {
    throw new EnvironmentConfigurationError(invalidPortMessage);
  }

  const port = Number(trimmedPort);
  if (!Number.isSafeInteger(port) || port < MIN_PORT || port > MAX_PORT) {
    throw new EnvironmentConfigurationError(invalidPortMessage);
  }

  return port;
}

function readMongoUri(): string {
  const mongoUri = process.env.MONGODB_URI;
  if (typeof mongoUri !== "string" || mongoUri.trim().length === 0) {
    throw new EnvironmentConfigurationError("MONGODB_URI environment variable is required.");
  }

  return mongoUri.trim();
}

export function getEnvironment(): ServerEnvironment {
  if (cachedEnvironment) {
    return cachedEnvironment;
  }

  loadEnvironmentFile();

  cachedEnvironment = {
    port: parsePort(),
    mongoUri: readMongoUri(),
  };

  return cachedEnvironment;
}
