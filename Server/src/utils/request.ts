import { randomUUID } from "node:crypto";
import type { Response } from "express";

export function createRequestId(): string {
  return `req_${randomUUID()}`;
}

export function getRequestId(res: Response): string {
  const requestId = res.locals.requestId;
  return typeof requestId === "string" ? requestId : createRequestId();
}
