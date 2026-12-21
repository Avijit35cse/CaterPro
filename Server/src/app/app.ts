import express, { type Express } from "express";
import { errorHandler } from "../middlewares/errorHandler.js";
import { notFoundHandler } from "../middlewares/notFound.js";
import { requestContext } from "../middlewares/requestContext.js";
import { registerRoutes } from "./routes.js";

export function createApp(): Express {
  const app = express();

  app.disable("x-powered-by");
  app.use(requestContext);
  app.use(express.json());
  registerRoutes(app);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
