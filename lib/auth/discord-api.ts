type FetchLike = typeof fetch;

export const DEFAULT_DISCORD_API_TIMEOUT_MS = 10_000;
export const MIN_DISCORD_API_TIMEOUT_MS = 1_000;
export const MAX_DISCORD_API_TIMEOUT_MS = 30_000;

export type DiscordApiRequestOptions = {
  fetchImpl?: FetchLike;
  timeoutMs?: number;
};

export class DiscordApiUnavailableError extends Error {
  constructor() {
    super("Discord is temporarily unavailable.");
    this.name = "DiscordApiUnavailableError";
  }
}

export function resolveDiscordApiTimeoutMs(
  raw = process.env.DISCORD_API_TIMEOUT_MS,
): number {
  const candidate = raw?.trim();
  if (!candidate) {
    return DEFAULT_DISCORD_API_TIMEOUT_MS;
  }

  if (!/^\d+$/.test(candidate)) {
    throw new Error("DISCORD_API_TIMEOUT_MS must be a whole number of milliseconds.");
  }

  const value = Number(candidate);
  if (value < MIN_DISCORD_API_TIMEOUT_MS || value > MAX_DISCORD_API_TIMEOUT_MS) {
    throw new Error(
      `DISCORD_API_TIMEOUT_MS must be between ${MIN_DISCORD_API_TIMEOUT_MS} and ${MAX_DISCORD_API_TIMEOUT_MS}.`,
    );
  }

  return value;
}

export async function discordApiFetch(
  input: Parameters<FetchLike>[0],
  init: RequestInit = {},
  options: DiscordApiRequestOptions = {},
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? resolveDiscordApiTimeoutMs();
  if (timeoutMs < MIN_DISCORD_API_TIMEOUT_MS || timeoutMs > MAX_DISCORD_API_TIMEOUT_MS) {
    throw new Error("Discord API timeout is outside the supported range.");
  }

  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const signal = init.signal
    ? AbortSignal.any([init.signal, timeoutSignal])
    : timeoutSignal;

  try {
    return await (options.fetchImpl ?? fetch)(input, {
      ...init,
      cache: "no-store",
      signal,
    });
  } catch {
    throw new DiscordApiUnavailableError();
  }
}
