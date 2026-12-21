import type { Server } from "node:http";
import { createApp } from "./app/app.js";
import {
  closeDatabaseConnection,
  connectToDatabase,
  DatabaseIndexInitializationError,
  getDatabase,
  initializeDatabaseIndexes,
} from "./config/database.js";
import { EnvironmentConfigurationError, getEnvironment } from "./config/env.js";

let httpServer: Server | null = null;
let isShuttingDown = false;

async function closeHttpServer(server: Server): Promise<void> {
  if (!server.listening) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    server.close((error?: Error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
}

async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  console.log(`Received ${signal}. Shutting down CaterPro API...`);

  try {
    if (httpServer) {
      await closeHttpServer(httpServer);
    }

    await closeDatabaseConnection();
    console.log("CaterPro API shutdown complete.");
  } catch {
    process.exitCode = 1;
    console.error("Error during CaterPro API shutdown.");
  }
}

function registerShutdownHandlers(): void {
  process.once("SIGINT", () => {
    void shutdown("SIGINT");
  });

  process.once("SIGTERM", () => {
    void shutdown("SIGTERM");
  });
}

async function startServer(): Promise<void> {
  const { port } = getEnvironment();
  const app = createApp();

  await connectToDatabase();

  if (isShuttingDown) {
    await closeDatabaseConnection().catch(() => undefined);
    return;
  }

  await initializeDatabaseIndexes(await getDatabase());

  if (isShuttingDown) {
    await closeDatabaseConnection().catch(() => undefined);
    return;
  }

  console.log("Connected to MongoDB.");

  const server = app.listen(port, () => {
    console.log(`CaterPro API listening on port ${port}`);
  });

  httpServer = server;

  server.on("error", (error: NodeJS.ErrnoException) => {
    if (isShuttingDown) {
      return;
    }

    isShuttingDown = true;
    process.exitCode = 1;

    if (error.code === "EADDRINUSE") {
      console.error(`Failed to start HTTP server: port ${port} is already in use.`);
    } else {
      console.error("Failed to start HTTP server.");
    }

    void closeHttpServer(server)
      .catch(() => undefined)
      .finally(() => {
        void closeDatabaseConnection().catch(() => undefined);
      });
  });
}

registerShutdownHandlers();

startServer().catch(async (error: unknown) => {
  process.exitCode = 1;

  await closeDatabaseConnection().catch(() => undefined);

  if (isShuttingDown) {
    return;
  }

  if (
    error instanceof EnvironmentConfigurationError ||
    error instanceof DatabaseIndexInitializationError
  ) {
    console.error(error.message);
    return;
  }

  console.error("CaterPro API startup failed.");
});
