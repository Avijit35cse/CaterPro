import {
  MongoBulkWriteError,
  MongoError,
  MongoServerError,
  type WriteError,
} from "mongodb";

const DUPLICATE_KEY_CODE = 11000;
const DUPLICATE_KEY_CODE_NAME = "DuplicateKey";

export type MongoErrorClassification =
  | "duplicate-key"
  | "server-error"
  | "driver-error"
  | "unknown-error";

export interface NormalizedMongoError {
  readonly classification: MongoErrorClassification;
  readonly message: string;
}

const SAFE_MESSAGES: Readonly<Record<MongoErrorClassification, string>> = {
  "duplicate-key": "The operation conflicts with existing data.",
  "server-error": "A database operation failed.",
  "driver-error": "A database operation failed.",
  "unknown-error": "An unexpected error occurred.",
};

function isDuplicateKeyMarker(code: unknown, codeName: unknown): boolean {
  return code === DUPLICATE_KEY_CODE || codeName === DUPLICATE_KEY_CODE_NAME;
}

function hasDuplicateKeyError(error: MongoServerError): boolean {
  const code: unknown = error.code;
  const codeName: unknown = error.codeName;

  if (isDuplicateKeyMarker(code, codeName)) {
    return true;
  }

  if (error instanceof MongoBulkWriteError) {
    const writeErrors: WriteError | ReadonlyArray<WriteError> = error.writeErrors;
    const writeErrorList: ReadonlyArray<WriteError> = Array.isArray(writeErrors)
      ? [...writeErrors]
      : [writeErrors];

    return writeErrorList.some((writeError) => {
      const writeErrorCode: unknown = writeError.code;
      return writeErrorCode === DUPLICATE_KEY_CODE;
    });
  }

  return false;
}

function isMongoServerError(error: unknown): error is MongoServerError {
  return error instanceof MongoServerError;
}

function isMongoError(error: unknown): error is MongoError {
  return error instanceof MongoError;
}

/** Detects duplicate-key failures without inspecting raw driver messages. */
export function isDuplicateKeyError(error: unknown): boolean {
  return isMongoServerError(error) && hasDuplicateKeyError(error);
}

/** Classifies an error into a small set of safe, non-domain categories. */
export function classifyMongoError(error: unknown): MongoErrorClassification {
  if (isDuplicateKeyError(error)) {
    return "duplicate-key";
  }

  if (isMongoServerError(error)) {
    return "server-error";
  }

  if (isMongoError(error)) {
    return "driver-error";
  }

  return "unknown-error";
}

/**
 * Returns only a safe classification and generic message. Raw driver messages,
 * stack traces, connection strings, and credentials are never propagated.
 */
export function normalizeMongoError(error: unknown): NormalizedMongoError {
  const classification = classifyMongoError(error);

  return {
    classification,
    message: SAFE_MESSAGES[classification],
  };
}
