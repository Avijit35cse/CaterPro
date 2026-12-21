import type { Express } from "express";
import { healthRouter } from "../modules/health/health.routes.js";
import { v1Router } from "./v1.router.js";

export function registerRoutes(app: Express): void {
  app.use("/api/health", healthRouter);
  app.use("/api/v1", v1Router);
}
