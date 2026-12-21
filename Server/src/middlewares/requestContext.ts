import type { NextFunction, Request, Response } from "express";
import { createRequestId } from "../utils/request.js";

export function requestContext(_req: Request, res: Response, next: NextFunction): void {
  res.locals.requestId = createRequestId();
  next();
}
