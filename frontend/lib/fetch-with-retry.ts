import {
  serializeError,
  serializeResponseHeaders,
} from "./serialize-error";

export type FetchWithRetryOptions = {
  /** Label used in logs, e.g. "google-news-rss" */
  source: string;
  timeoutMs: number;
  retries?: number;
  retryDelayMs?: number;
  init?: RequestInit;
};

export type FetchWithRetryResult = {
  response: Response | null;
  error: string | null;
  durationMs: number;
  attempts: number;
  source: string;
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function mergeSignals(
  signals: AbortSignal[],
): AbortSignal | undefined {
  const active = signals.filter(Boolean);
  if (active.length === 0) return undefined;
  if (active.length === 1) return active[0];

  const controller = new AbortController();
  for (const signal of active) {
    if (signal.aborted) {
      controller.abort(signal.reason);
      return controller.signal;
    }
    signal.addEventListener(
      "abort",
      () => controller.abort(signal.reason),
      { once: true },
    );
  }
  return controller.signal;
}

async function readResponseBodyPreview(
  response: Response,
  maxLength = 500,
): Promise<string | null> {
  try {
    const text = await response.clone().text();
    return text.slice(0, maxLength);
  } catch (error) {
    return `<<failed to read body: ${error instanceof Error ? error.message : String(error)}>>`;
  }
}

function logFetchFailure(
  source: string,
  attempt: number,
  durationMs: number,
  url: string,
  kind: "http" | "timeout" | "error",
  details: Record<string, unknown>,
): void {
  const log = kind === "timeout" ? console.warn : console.warn;
  log(`[fetch] ${kind} source=${source} attempt=${attempt}`, {
    url,
    durationMs,
    ...details,
  });
}

export async function fetchWithRetry(
  url: string,
  options: FetchWithRetryOptions,
): Promise<FetchWithRetryResult> {
  const retries = options.retries ?? 2;
  const retryDelayMs = options.retryDelayMs ?? 300;
  const started = Date.now();
  let lastError: string | null = null;

  for (let attempt = 1; attempt <= retries + 1; attempt += 1) {
    const attemptStarted = Date.now();
    let response: Response | null = null;

    try {
      const timeoutSignal = AbortSignal.timeout(options.timeoutMs);
      const signal = mergeSignals([
        timeoutSignal,
        options.init?.signal,
      ].filter((s): s is AbortSignal => s !== undefined && s !== null));

      response = await fetch(url, {
        ...options.init,
        signal,
      });

      const durationMs = Date.now() - attemptStarted;
      if (response.ok) {
        if (durationMs > options.timeoutMs * 0.75) {
          console.warn(
            `[fetch] slow success source=${options.source} attempt=${attempt} durationMs=${durationMs}`,
          );
        }
        return {
          response,
          error: null,
          durationMs: Date.now() - started,
          attempts: attempt,
          source: options.source,
        };
      }

      const bodyPreview = await readResponseBodyPreview(response);
      lastError = `HTTP ${response.status} ${response.statusText}`.trim();

      logFetchFailure(options.source, attempt, durationMs, url, "http", {
        error: new Error(lastError),
        ...serializeError(new Error(lastError)),
        responseStatus: response.status,
        responseStatusText: response.statusText,
        responseHeaders: serializeResponseHeaders(response),
        responseBodyPreview: bodyPreview,
      });
    } catch (error) {
      const durationMs = Date.now() - attemptStarted;
      const serialized = serializeError(error);
      lastError = serialized.message || "Unknown fetch error";
      const isTimeout =
        serialized.name === "TimeoutError" ||
        serialized.name === "AbortError" ||
        lastError.toLowerCase().includes("timeout") ||
        lastError.toLowerCase().includes("aborted");

      logFetchFailure(
        options.source,
        attempt,
        durationMs,
        url,
        isTimeout ? "timeout" : "error",
        {
          error,
          ...serialized,
          responseStatus: response?.status ?? null,
          responseStatusText: response?.statusText ?? null,
          responseHeaders: response ? serializeResponseHeaders(response) : null,
        },
      );
    }

    if (attempt <= retries) {
      await sleep(retryDelayMs * attempt);
    }
  }

  return {
    response: null,
    error: lastError,
    durationMs: Date.now() - started,
    attempts: retries + 1,
    source: options.source,
  };
}
