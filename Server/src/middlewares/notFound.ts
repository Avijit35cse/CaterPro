import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/api-error.js";

export function notFoundHandler(_req: Request, res: Response, next: NextFunction): void {
  next(new ApiError(404, "NOT_FOUND", "The requested resource was not found."));
}
