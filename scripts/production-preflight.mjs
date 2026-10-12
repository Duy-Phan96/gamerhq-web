import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const DEFAULT_DISCORD_API_TIMEOUT_MS = 10_000;
export const MIN_DISCORD_API_TIMEOUT_MS = 1_000;
export const MAX_DISCORD_API_TIMEOUT_MS = 30_000;
export const DEFAULT_HOST_API_TIMEOUT_MS = 10_000;
export const MIN_HOST_API_TIMEOUT_MS = 1_000;
export const MAX_HOST_API_TIMEOUT_MS = 30_000;

const DISCORD_CALLBACK_PATH = "/api/auth/discord/callback";
const LOOPBACK_HOSTNAMES = new Set([
  "0.0.0.0",
  "127.0.0.1",
  "::",
  "::1",
  "[::]",
  "[::1]",
  "localhost",
]);
const PLACEHOLDER_RELEASE_IDENTITIES = new Set([
  "development",
  "local",
  "unknown",
  "unversioned",
]);

export class ProductionPreflightError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "ProductionPreflightError";
    this.code = code;
  }
}

function requiredEnvironmentValue(environment, name) {
  const value = environment[name]?.trim();
  if (!value) {
    throw new ProductionPreflightError(
      "missing_environment",
      `Missing required production environment variable: ${name}.`,
    );
  }
  return value;
}

function parseEnvironmentUrl(value, name) {
  try {
    return new URL(value);
  } catch {
    throw new ProductionPreflightError(
      "invalid_url",
      `${name} must be a valid absolute URL.`,
    );
  }
}

export function resolveDiscordApiTimeoutMs(rawValue) {
  if (rawValue === undefined || rawValue.trim() === "") {
    return DEFAULT_DISCORD_API_TIMEOUT_MS;
  }

  const normalized = rawValue.trim();
  if (!/^\d+$/.test(normalized)) {
    throw new ProductionPreflightError(
      "invalid_discord_timeout",
      "DISCORD_API_TIMEOUT_MS must be a whole number of milliseconds.",
    );
  }

  const timeoutMs = Number(normalized);
  if (
    !Number.isSafeInteger(timeoutMs) ||
    timeoutMs < MIN_DISCORD_API_TIMEOUT_MS ||
    timeoutMs > MAX_DISCORD_API_TIMEOUT_MS
  ) {
    throw new ProductionPreflightError(
      "invalid_discord_timeout",
      `DISCORD_API_TIMEOUT_MS must be between ${MIN_DISCORD_API_TIMEOUT_MS} and ${MAX_DISCORD_API_TIMEOUT_MS}.`,
    );
  }

  return timeoutMs;
}

export function resolveHostApiTimeoutMs(rawValue) {
  if (rawValue === undefined || rawValue.trim() === "") {
    return DEFAULT_HOST_API_TIMEOUT_MS;
  }

  const normalized = rawValue.trim();
  if (!/^\d+$/.test(normalized)) {
    throw new ProductionPreflightError(
      "invalid_host_timeout",
      "GAMERHQ_HOST_API_TIMEOUT_MS must be a whole number of milliseconds.",
    );
  }

  const timeoutMs = Number(normalized);
  if (
    !Number.isSafeInteger(timeoutMs) ||
    timeoutMs < MIN_HOST_API_TIMEOUT_MS ||
    timeoutMs > MAX_HOST_API_TIMEOUT_MS
  ) {
    throw new ProductionPreflightError(
      "invalid_host_timeout",
      `GAMERHQ_HOST_API_TIMEOUT_MS must be between ${MIN_HOST_API_TIMEOUT_MS} and ${MAX_HOST_API_TIMEOUT_MS}.`,
    );
  }

  return timeoutMs;
}

export function validateProductionEnvironment(environment = process.env) {
  if (environment.NODE_ENV !== "production") {
    throw new ProductionPreflightError(
      "invalid_node_environment",
      "NODE_ENV must be production for the production preflight.",
    );
  }

  const discordClientId = requiredEnvironmentValue(
    environment,
    "DISCORD_CLIENT_ID",
  );
  if (!/^\d+$/.test(discordClientId)) {
    throw new ProductionPreflightError(
      "invalid_discord_client_id",
      "DISCORD_CLIENT_ID must be a Discord snowflake string.",
    );
  }

  const discordClientSecret = requiredEnvironmentValue(
    environment,
    "DISCORD_CLIENT_SECRET",
  );
  const redirectUri = parseEnvironmentUrl(
    requiredEnvironmentValue(environment, "DISCORD_REDIRECT_URI"),
    "DISCORD_REDIRECT_URI",
  );
  if (
    redirectUri.protocol !== "https:" ||
    redirectUri.pathname !== DISCORD_CALLBACK_PATH ||
    redirectUri.username ||
    redirectUri.password ||
    redirectUri.search ||
    redirectUri.hash
  ) {
    throw new ProductionPreflightError(
      "invalid_discord_redirect",
      `DISCORD_REDIRECT_URI must be an HTTPS URL ending exactly in ${DISCORD_CALLBACK_PATH}.`,
    );
  }

  const sessionSecret = requiredEnvironmentValue(environment, "SESSION_SECRET");
  if (sessionSecret.length < 32) {
    throw new ProductionPreflightError(
      "weak_session_secret",
      "SESSION_SECRET must contain at least 32 characters.",
    );
  }

  const hostApiUrl = parseEnvironmentUrl(
    requiredEnvironmentValue(environment, "GAMERHQ_HOST_API_URL"),
    "GAMERHQ_HOST_API_URL",
  );
  if (
    !["http:", "https:"].includes(hostApiUrl.protocol) ||
    hostApiUrl.username ||
    hostApiUrl.password ||
    hostApiUrl.search ||
    hostApiUrl.hash ||
    hostApiUrl.pathname !== "/"
  ) {
    throw new ProductionPreflightError(
      "invalid_host_api_url",
      "GAMERHQ_HOST_API_URL must be an HTTP(S) origin without credentials, path, query or fragment.",
    );
  }
  if (LOOPBACK_HOSTNAMES.has(hostApiUrl.hostname.toLowerCase())) {
    throw new ProductionPreflightError(
      "host_api_loopback",
      "GAMERHQ_HOST_API_URL must use the private Host service address, not container loopback.",
    );
  }

  const hostApiSecret = requiredEnvironmentValue(
    environment,
    "GAMERHQ_HOST_API_SECRET",
  );
  if (hostApiSecret.length < 32) {
    throw new ProductionPreflightError(
      "weak_host_api_secret",
      "GAMERHQ_HOST_API_SECRET must contain at least 32 characters.",
    );
  }

  const webVersion = requiredEnvironmentValue(environment, "GAMERHQ_WEB_VERSION");
  if (PLACEHOLDER_RELEASE_IDENTITIES.has(webVersion.toLowerCase())) {
    throw new ProductionPreflightError(
      "placeholder_release_identity",
      "GAMERHQ_WEB_VERSION must identify an immutable accepted candidate.",
    );
  }

  return {
    discordClientId,
    discordClientSecret,
    redirectUri: redirectUri.toString(),
    discordApiTimeoutMs: resolveDiscordApiTimeoutMs(
      environment.DISCORD_API_TIMEOUT_MS,
    ),
    sessionSecret,
    hostApiUrl: hostApiUrl.origin,
    hostApiSecret,
    hostApiTimeoutMs: resolveHostApiTimeoutMs(
      environment.GAMERHQ_HOST_API_TIMEOUT_MS,
    ),
    webVersion,
  };
}

async function safeHostFetch(fetchImpl, url, init, timeoutMs) {
  try {
    return await fetchImpl(url, {
      ...init,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      throw new ProductionPreflightError(
        "host_timeout",
        "The private GamerHQ Host API did not respond before the configured timeout.",
      );
    }

    throw new ProductionPreflightError(
      "host_unavailable",
      "The private GamerHQ Host API could not be reached from this container.",
    );
  }
}

function hostProbeHeaders(secret) {
  return {
    accept: "application/json",
    authorization: `Bearer ${secret}`,
    "x-gamerhq-authorized-guild-ids": "",
  };
}

export async function probeHostApi(configuration, fetchImpl = fetch) {
  const endpoint = new URL(
    "/api/v1/me/servers",
    `${configuration.hostApiUrl}/`,
  );
  const invalidSecret = `gamerhq-web-preflight-invalid-${randomUUID()}`;

  const invalidResponse = await safeHostFetch(
    fetchImpl,
    endpoint,
    {
      method: "GET",
      headers: hostProbeHeaders(invalidSecret),
    },
    configuration.hostApiTimeoutMs,
  );
  if (invalidResponse.status !== 401) {
    throw new ProductionPreflightError(
      "host_auth_boundary_failed",
      "The Host API did not reject an invalid service credential with HTTP 401.",
    );
  }

  const authenticatedResponse = await safeHostFetch(
    fetchImpl,
    endpoint,
    {
      method: "GET",
      headers: hostProbeHeaders(configuration.hostApiSecret),
    },
    configuration.hostApiTimeoutMs,
  );

  if (authenticatedResponse.status === 401) {
    throw new ProductionPreflightError(
      "host_secret_rejected",
      "The Host API rejected the configured service credential.",
    );
  }
  if (!authenticatedResponse.ok) {
    throw new ProductionPreflightError(
      "host_contract_unavailable",
      `The Host API compatibility probe failed with HTTP ${authenticatedResponse.status}.`,
    );
  }

  let payload;
  try {
    payload = await authenticatedResponse.json();
  } catch {
    throw new ProductionPreflightError(
      "host_contract_invalid",
      "The Host API compatibility probe did not return valid JSON.",
    );
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    !Array.isArray(payload.servers)
  ) {
    throw new ProductionPreflightError(
      "host_contract_invalid",
      "The Host API compatibility probe did not return the expected servers envelope.",
    );
  }
  if (payload.servers.length !== 0) {
    throw new ProductionPreflightError(
      "host_authorization_scope_failed",
      "The Host returned server data for an empty authorized-guild scope.",
    );
  }

  return { status: authenticatedResponse.status };
}

export async function runProductionPreflight({
  environment = process.env,
  fetchImpl = fetch,
  writeLine = console.log,
} = {}) {
  const configuration = validateProductionEnvironment(environment);

  writeLine("Configuration validation: PASS");
  await probeHostApi(configuration, fetchImpl);
  writeLine("Host invalid-credential rejection: PASS");
  writeLine("Host authenticated empty-scope contract probe: PASS");
  writeLine(`Release identity: ${configuration.webVersion}`);
  writeLine("Production preflight: PASS");

  return configuration;
}

function isMainModule() {
  const entrypoint = process.argv[1];
  return Boolean(
    entrypoint && import.meta.url === pathToFileURL(resolve(entrypoint)).href,
  );
}

if (isMainModule()) {
  runProductionPreflight().catch((error) => {
    const message =
      error instanceof ProductionPreflightError
        ? error.message
        : "The production preflight failed unexpectedly.";
    console.error(`Production preflight: FAIL — ${message}`);
    process.exitCode = 1;
  });
}
