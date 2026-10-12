export const DEFAULT_HOST_API_TIMEOUT_MS = 10_000;
export const MIN_HOST_API_TIMEOUT_MS = 1_000;
export const MAX_HOST_API_TIMEOUT_MS = 30_000;

export function resolveHostApiTimeoutMs(
  rawValue = process.env.GAMERHQ_HOST_API_TIMEOUT_MS,
): number {
  const candidate = rawValue?.trim();
  if (!candidate) {
    return DEFAULT_HOST_API_TIMEOUT_MS;
  }

  if (!/^\d+$/.test(candidate)) {
    throw new Error(
      "GAMERHQ_HOST_API_TIMEOUT_MS must be a whole number of milliseconds.",
    );
  }

  const timeoutMs = Number(candidate);
  if (
    !Number.isSafeInteger(timeoutMs) ||
    timeoutMs < MIN_HOST_API_TIMEOUT_MS ||
    timeoutMs > MAX_HOST_API_TIMEOUT_MS
  ) {
    throw new Error(
      `GAMERHQ_HOST_API_TIMEOUT_MS must be between ${MIN_HOST_API_TIMEOUT_MS} and ${MAX_HOST_API_TIMEOUT_MS} milliseconds.`,
    );
  }

  return timeoutMs;
}

export function createHostRequestSignal(
  timeoutMs: number,
  existingSignal?: AbortSignal | null,
): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  return existingSignal
    ? AbortSignal.any([existingSignal, timeoutSignal])
    : timeoutSignal;
}

export function isHostRequestAbort(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === "AbortError" || error.name === "TimeoutError")
  );
}
