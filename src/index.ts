import { type Server } from "http";

import { CONFIG } from "./CONFIG";
import { createServer } from "./server";
import { isTestingEnvironment } from "./utils/general";
import { logger } from "./utils/logger";

type ShutdownSignal = "SIGINT" | "SIGTERM";

type ShutdownHandlerRegistry = Partial<Record<ShutdownSignal, () => void>>;

function getShutdownHandlerRegistry(): ShutdownHandlerRegistry {
  const key = "__searchApiShutdownHandlers";
  const globalWithRegistry = globalThis as typeof globalThis & {
    [key: string]: ShutdownHandlerRegistry | undefined
  };

  if (!globalWithRegistry[key]) {
    globalWithRegistry[key] = {};
  }

  return globalWithRegistry[key] as ShutdownHandlerRegistry;
}

async function gracefulShutdown(serverInstance: Server) {
  try {
    logger.info("Closing HTTP server...");
    await new Promise<void>((resolve, reject) => {
      serverInstance.close(error => {
        if (error) {
          reject(error);

          return;
        }

        resolve();
      });
    });

    await new Promise(resolve => {
      setTimeout(resolve, 500);
    });

    logger.info("Server shut down gracefully.");
  }
  catch(error) {
    logger.error({ err: error }, "Error during graceful shutdown");
  }
}

export async function run() {
  const port = CONFIG.PORT;

  const server = createServer(port, "Search API");
  let isShuttingDown = false;

  if (isTestingEnvironment()) {
    logger.info(`Test server at ${port}`);
    logger.info(`Swagger UI at http://127.0.0.1:${port}/testing/api-docs`);
  }

  function registerShutdownSignal(signal: ShutdownSignal) {
    const registry = getShutdownHandlerRegistry();
    const existingHandler = registry[signal];

    if (existingHandler) {
      process.off(signal, existingHandler);
    }

    const handler = () => {
      if (isShuttingDown) {
        logger.info({ signal }, "Shutdown already in progress, skipping duplicate signal");

        return;
      }

      isShuttingDown = true;

      const signalName = signal === "SIGINT" ? "SIGINT" : "SIGTERM";

      logger.info(`Received ${signalName} signal, shutting down gracefully...`);

      void (async() => {
        try {
          await gracefulShutdown(server);
        }
        catch(error) {
          logger.error({ err: error, signal }, `${signalName} shutdown failed`);
        }
      })();
    };

    registry[signal] = handler;
    process.on(signal, handler);
  }

  registerShutdownSignal("SIGTERM");
  registerShutdownSignal("SIGINT");
}

run().catch(err => {
  console.error(err);
});