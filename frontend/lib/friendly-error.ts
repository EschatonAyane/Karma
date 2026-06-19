export function formatFriendlyError(
  message: string | null | undefined,
  fallback = "Something went wrong. Please try again.",
): string {
  if (!message?.trim()) return fallback;

  const lower = message.toLowerCase();

  if (
    lower.includes("failed to fetch") ||
    lower.includes("networkerror") ||
    lower.includes("network request failed") ||
    lower.includes("could not reach")
  ) {
    return "Network connection failed. Check your internet and try again.";
  }

  if (
    lower.includes("timeout") ||
    lower.includes("timed out") ||
    lower.includes("aborted")
  ) {
    return "Request timed out. The server took too long to respond.";
  }

  if (lower.includes("502") || lower.includes("503") || lower.includes("504")) {
    return "News service is temporarily unavailable. Please try again shortly.";
  }

  return message;
}

export function isTimeoutError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const name = error.name.toLowerCase();
  const message = error.message.toLowerCase();
  return (
    name === "timeouterror" ||
    message.includes("timeout") ||
    message.includes("timed out") ||
    message.includes("signal timed out")
  );
}

export function isAbortError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const name = error.name.toLowerCase();
  const message = error.message.toLowerCase();
  return (
    name === "aborterror" ||
    message.includes("aborted") ||
    message.includes("abort")
  );
}
