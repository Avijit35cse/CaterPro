export interface PaginationInput {
  readonly page?: unknown;
  readonly limit?: unknown;
}

export interface PaginationRequest {
  readonly page: number;
  readonly limit: number;
}

export interface PaginationFieldError {
  readonly field: "page" | "limit";
  readonly message: string;
}

export type ParsedPagination =
  | { readonly ok: true; readonly value: PaginationRequest }
  | { readonly ok: false; readonly errors: readonly PaginationFieldError[] };

export interface PaginationMeta {
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
}

export type PaginationMetaResult =
  | { readonly ok: true; readonly value: PaginationMeta }
  | { readonly ok: false; readonly message: string };

export interface MongoPaginationOptions {
  readonly skip: number;
  readonly limit: number;
}

export type MongoPaginationOptionsResult =
  | { readonly ok: true; readonly value: MongoPaginationOptions }
  | { readonly ok: false; readonly message: string };

const POSITIVE_INTEGER_MESSAGE = "Must be an integer greater than or equal to 1.";
const INVALID_PAGINATION_MESSAGE = "Pagination values must be positive safe integers.";
const NON_NEGATIVE_TOTAL_MESSAGE = "Total must be a non-negative safe integer.";
const RANGE_TOO_LARGE_MESSAGE = "Pagination range is too large.";

function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 1;
}

function parsePositiveInteger(value: unknown): number | null {
  if (typeof value === "number") {
    return isPositiveSafeInteger(value) ? value : null;
  }

  if (typeof value === "string") {
    const normalized = value.trim();

    if (!/^\d+$/.test(normalized)) {
      return null;
    }

    const parsed = Number(normalized);
    return isPositiveSafeInteger(parsed) ? parsed : null;
  }

  return null;
}

/**
 * Parses explicit page/limit inputs.
 *
 * The API contract marks default and maximum limit values as PENDING, so this
 * helper deliberately applies no defaults and no maximum cap. Callers must
 * supply explicit values approved elsewhere before list endpoints are wired.
 */
export function parsePagination(input: PaginationInput): ParsedPagination {
  const page = parsePositiveInteger(input.page);
  const limit = parsePositiveInteger(input.limit);
  const errors: PaginationFieldError[] = [];

  if (page === null) {
    errors.push({ field: "page", message: POSITIVE_INTEGER_MESSAGE });
  }

  if (limit === null) {
    errors.push({ field: "limit", message: POSITIVE_INTEGER_MESSAGE });
  }

  if (page === null || limit === null) {
    return { ok: false, errors };
  }

  return { ok: true, value: { page, limit } };
}

/** Calculates response metadata from validated pagination and a query total. */
export function calculatePaginationMeta(
  request: PaginationRequest,
  total: unknown,
): PaginationMetaResult {
  if (!isPositiveSafeInteger(request.page) || !isPositiveSafeInteger(request.limit)) {
    return { ok: false, message: INVALID_PAGINATION_MESSAGE };
  }

  if (typeof total !== "number" || !Number.isSafeInteger(total) || total < 0) {
    return { ok: false, message: NON_NEGATIVE_TOTAL_MESSAGE };
  }

  return {
    ok: true,
    value: {
      page: request.page,
      limit: request.limit,
      total,
      totalPages: Math.ceil(total / request.limit),
    },
  };
}

/** Calculates safe `skip`/`limit` values for a driver find operation. */
export function toMongoPaginationOptions(
  request: PaginationRequest,
): MongoPaginationOptionsResult {
  if (!isPositiveSafeInteger(request.page) || !isPositiveSafeInteger(request.limit)) {
    return { ok: false, message: POSITIVE_INTEGER_MESSAGE };
  }

  const skip = (request.page - 1) * request.limit;

  if (!Number.isSafeInteger(skip)) {
    return { ok: false, message: RANGE_TOO_LARGE_MESSAGE };
  }

  return { ok: true, value: { skip, limit: request.limit } };
}
