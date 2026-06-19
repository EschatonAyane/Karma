export function serializeError(error: unknown): {
  name: string;
  message: string;
  stack: string | undefined;
  cause: unknown;
} {
  if (error instanceof Error) {
    const cause =
      error.cause instanceof Error
        ? {
            name: error.cause.name,
            message: error.cause.message,
            stack: error.cause.stack,
            cause: error.cause.cause,
          }
        : error.cause;

    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
      cause,
    };
  }

  return {
    name: "UnknownError",
    message: String(error),
    stack: undefined,
    cause: undefined,
  };
}

export function serializeResponseHeaders(
  response: Response,
): Record<string, string> {
  const headers: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    headers[key] = value;
  });
  return headers;
}
