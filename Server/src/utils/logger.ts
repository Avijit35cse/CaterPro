export interface RequestLogContext {
  requestId: string;
  method: string;
  path: string;
}

export function logRequestError(context: RequestLogContext, message: string): void {
  const timestamp = new Date().toISOString();
  console.error(
    `[${timestamp}] ${context.requestId} ${context.method} ${context.path}: ${message}`,
  );
}
