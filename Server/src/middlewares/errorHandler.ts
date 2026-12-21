import type { NextFunction, Request, Response } from "express";
import type { ApiErrorBody, ApiErrorCode, ApiErrorDetail } from "../types/api.js";
import { ApiError } from "../utils/api-error.js";
import { logRequestError } from "../utils/logger.js";
import { getRequestId } from "../utils/request.js";

function isJsonParseError(error: unknown): boolean {
  if (!(error instanceof SyntaxError)) {
    return false;
  }

  const candidate = error as SyntaxError & { status?: unknown; type?: unknown };
  return candidate.status === 400 && candidate.type === "entity.parse.failed";
}

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const requestId = getRequestId(res);
  const context = {
    requestId,
    method: req.method,
    path: req.originalUrl,
  };

  if (res.headersSent) {
    logRequestError(context, "Response headers were already sent before an error occurred.");
    next(error);
    return;
  }

  let status = 500;
  let code: ApiErrorCode = "INTERNAL_ERROR";
  let message = "An unexpected server error occurred.";
  let details: ApiErrorDetail[] | undefined;
  let logMessage = "Unexpected request failure.";

  if (error instanceof ApiError) {
    status = error.status;
    code = error.code;
    message = error.message;
    details = error.details;
    logMessage = message;
  } else if (isJsonParseError(error)) {
    status = 400;
    code = "BAD_REQUEST";
    message = "Request body contains invalid JSON.";
    logMessage = message;
  }

  logRequestError(context, logMessage);

  const body: ApiErrorBody = {
    success: false,
    error: { code, message, requestId },
  };

  if (details) {
    body.error.details = details;
  }

  res.status(status).json(body);
}
