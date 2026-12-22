import assert from "node:assert/strict";

const DEFAULT_ORIGIN = "http://127.0.0.1:3000";
const BROWSER_ACCEPT =
  "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8";
const rawOrigin =
  process.env.GAMERHQ_WEB_PUBLIC_ORIGIN ?? process.argv[2] ?? DEFAULT_ORIGIN;
const expectedVersion =
  process.env.GAMERHQ_WEB_EXPECTED_VERSION ??
  process.argv[3] ??
  process.env.GAMERHQ_WEB_VERSION;

function normalizeOrigin(value) {
  const parsed = new URL(value);
  assert.ok(
    parsed.protocol === "http:" || parsed.protocol === "https:",
    "Smoke origin must use HTTP or HTTPS.",
  );
  assert.equal(parsed.username, "", "Smoke origin must not contain credentials.");
  assert.equal(parsed.password, "", "Smoke origin must not contain credentials.");
  assert.equal(parsed.pathname, "/", "Smoke origin must not contain a path.");
  assert.equal(parsed.search, "", "Smoke origin must not contain a query.");
  assert.equal(parsed.hash, "", "Smoke origin must not contain a fragment.");
  return parsed.origin;
}

const origin = normalizeOrigin(rawOrigin);

function requestUrl(path) {
  return new URL(path, `${origin}/`);
}

async function inspect(path, init = {}) {
  const headers = new Headers(init.headers);
  if (!headers.has("accept")) {
    headers.set("accept", BROWSER_ACCEPT);
  }

  const response = await fetch(requestUrl(path), {
    redirect: "manual",
    ...init,
    headers,
  });
  const body = await response.text();
  return { response, body };
}

function requireStatus(result, expected, label) {
  assert.equal(result.response.status, expected, `${label} returned an unexpected status.`);
}

function requireOneOfStatuses(result, expected, label) {
  assert.ok(
    expected.includes(result.response.status),
    `${label} returned status ${result.response.status}; expected one of ${expected.join(", ")}.`,
  );
}

function requireSecurityHeaders(response) {
  assert.ok(response.headers.get("content-security-policy"), "CSP header is missing.");
  assert.equal(
    response.headers.get("x-frame-options")?.toUpperCase(),
    "DENY",
    "Frame denial header is missing.",
  );
  assert.equal(
    response.headers.get("x-content-type-options")?.toLowerCase(),
    "nosniff",
    "MIME-sniffing protection is missing.",
  );
  assert.ok(
    response.headers.get("strict-transport-security"),
    "Production HSTS header is missing.",
  );
}

function getSetCookies(response) {
  if (typeof response.headers.getSetCookie === "function") {
    return response.headers.getSetCookie();
  }
  const combined = response.headers.get("set-cookie");
  return combined ? [combined] : [];
}

function requireLocalDestination(value, expectedPath, label) {
  const destination = new URL(value, `${origin}/`);
  assert.equal(destination.origin, origin, `${label} targeted another origin.`);
  assert.equal(destination.pathname, expectedPath, `${label} targeted the wrong path.`);
  assert.equal(destination.search, "", `${label} added an unexpected query.`);
  assert.equal(destination.hash, "", `${label} added an unexpected fragment.`);
}

function requireLocalRedirect(response, expectedPath, label) {
  const location = response.headers.get("location");
  assert.ok(location, `${label} did not include a redirect location.`);
  requireLocalDestination(location, expectedPath, label);
}

function requireRelativeRedirect(response, expectedPath, label) {
  const location = response.headers.get("location");
  assert.equal(location, expectedPath, `${label} did not use the expected relative location.`);
}

function extractMetaRefreshTarget(body) {
  const metaTags = body.match(/<meta\b[^>]*>/gi) ?? [];
  const refreshTag = metaTags.find((tag) =>
    /http-equiv\s*=\s*["']refresh["']/i.test(tag),
  );
  if (!refreshTag) {
    return null;
  }

  const content = refreshTag.match(/content\s*=\s*["']([^"']+)["']/i)?.[1];
  if (!content) {
    return null;
  }

  const separator = content.match(/(?:^|;)\s*url\s*=\s*(.+)$/i);
  return separator?.[1]?.trim() ?? null;
}

function requireLocalNavigation(result, expectedPath, label) {
  if ([301, 302, 303, 307, 308].includes(result.response.status)) {
    requireLocalRedirect(result.response, expectedPath, label);
    return;
  }

  assert.equal(
    result.response.status,
    200,
    `${label} returned status ${result.response.status} without a supported redirect.`,
  );
  assert.ok(
    result.response.headers.get("content-type")?.toLowerCase().includes("text/html"),
    `${label} returned 200 without an HTML navigation response.`,
  );

  const target = extractMetaRefreshTarget(result.body);
  assert.ok(target, `${label} returned 200 without a browser redirect marker.`);
  requireLocalDestination(target.replaceAll("&amp;", "&"), expectedPath, label);
  assert.equal(
    result.body.includes("Welcome back,"),
    false,
    `${label} rendered authenticated dashboard content without a session.`,
  );
}

function requireCookieAttributes(cookie, name, expectedAttributes) {
  assert.ok(cookie, `${name} cookie is missing.`);
  const segments = cookie.split(";").map((segment) => segment.trim().toLowerCase());
  assert.ok(
    segments[0].startsWith(`${name.toLowerCase()}=`),
    `${name} cookie has an unexpected name.`,
  );
  for (const attribute of expectedAttributes) {
    assert.ok(
      segments.includes(attribute.toLowerCase()),
      `${name} cookie is missing ${attribute}.`,
    );
  }
}

function serializedResponse(result) {
  const headers = [...result.response.headers.entries()]
    .map(([name, value]) => `${name}: ${value}`)
    .join("\n");
  return `${headers}\n${result.body}`;
}

function requireNoSecretLeaks(results) {
  const inspected = results.map(serializedResponse).join("\n");
  const secretNames = [
    "DISCORD_CLIENT_SECRET",
    "SESSION_SECRET",
    "GAMERHQ_HOST_API_SECRET",
  ];

  for (const name of secretNames) {
    const value = process.env[name];
    if (value) {
      assert.ok(!inspected.includes(value), `${name} appeared in an HTTP response.`);
    }
  }
}

async function run() {
  assert.ok(expectedVersion, "Expected release identity is missing.");
  assert.ok(process.env.DISCORD_CLIENT_ID, "DISCORD_CLIENT_ID is missing.");
  assert.ok(process.env.DISCORD_REDIRECT_URI, "DISCORD_REDIRECT_URI is missing.");

  const health = await inspect("/api/health", {
    headers: { accept: "application/json" },
  });
  requireStatus(health, 200, "Health route");
  requireSecurityHeaders(health.response);
  const healthPayload = JSON.parse(health.body);
  assert.deepEqual(
    healthPayload,
    {
      status: "ok",
      service: "gamerhq-web",
      version: expectedVersion,
    },
    "Health route returned an unexpected release identity.",
  );
  console.log("Health identity and security headers: PASS");

  const home = await inspect("/");
  requireStatus(home, 200, "Home page");
  requireSecurityHeaders(home.response);
  assert.ok(
    home.body.includes("Find games. Find mates. Play together."),
    "Home page content is missing.",
  );

  const login = await inspect("/login?error=session_expired");
  requireStatus(login, 200, "Login page");
  requireSecurityHeaders(login.response);
  assert.ok(login.body.includes("Sign in with Discord"), "Login page content is missing.");
  assert.ok(
    login.body.includes("Your Discord session expired. Please sign in again."),
    "Safe session-expired guidance is missing.",
  );
  console.log("Public home and login pages: PASS");

  const dashboard = await inspect("/dashboard");
  requireLocalNavigation(dashboard, "/login", "Unauthenticated dashboard");
  console.log("Unauthenticated dashboard redirect: PASS");

  const oauthStart = await inspect("/api/auth/discord/start?returnTo=https://evil.example");
  requireOneOfStatuses(oauthStart, [302, 303, 307, 308], "Discord OAuth start");
  const authorizationLocation = oauthStart.response.headers.get("location");
  assert.ok(authorizationLocation, "Discord OAuth start did not redirect.");
  const authorizationUrl = new URL(authorizationLocation);
  assert.equal(authorizationUrl.protocol, "https:", "Discord OAuth must use HTTPS.");
  assert.equal(authorizationUrl.hostname, "discord.com", "OAuth redirected to the wrong host.");
  assert.equal(
    authorizationUrl.pathname,
    "/oauth2/authorize",
    "OAuth redirected to the wrong Discord path.",
  );
  assert.equal(
    authorizationUrl.searchParams.get("client_id"),
    process.env.DISCORD_CLIENT_ID,
    "OAuth client ID is incorrect.",
  );
  assert.equal(
    authorizationUrl.searchParams.get("redirect_uri"),
    process.env.DISCORD_REDIRECT_URI,
    "OAuth callback is incorrect.",
  );
  assert.equal(authorizationUrl.searchParams.get("response_type"), "code");
  assert.equal(authorizationUrl.searchParams.get("scope"), "identify guilds");
  assert.equal(authorizationUrl.searchParams.get("code_challenge_method"), "S256");
  assert.ok(authorizationUrl.searchParams.get("state"), "OAuth state is missing.");
  assert.ok(
    authorizationUrl.searchParams.get("code_challenge"),
    "OAuth PKCE challenge is missing.",
  );
  assert.equal(
    authorizationUrl.searchParams.has("client_secret"),
    false,
    "OAuth redirect exposed a client secret parameter.",
  );

  const oauthCookies = getSetCookies(oauthStart.response);
  const oauthCookie = oauthCookies.find((cookie) => cookie.startsWith("gamerhq_oauth="));
  requireCookieAttributes(oauthCookie, "gamerhq_oauth", [
    "path=/",
    "httponly",
    "secure",
    "samesite=lax",
    "max-age=600",
  ]);
  console.log("Discord OAuth redirect and attempt cookie: PASS");

  const logout = await inspect("/api/auth/logout", {
    method: "POST",
    headers: {
      cookie: "gamerhq_session=dummy; gamerhq_oauth=dummy",
    },
  });
  requireStatus(logout, 303, "Logout");
  requireRelativeRedirect(logout.response, "/login", "Logout");
  const logoutCookies = getSetCookies(logout.response);
  for (const name of ["gamerhq_session", "gamerhq_oauth"]) {
    const cookie = logoutCookies.find((candidate) => candidate.startsWith(`${name}=`));
    assert.ok(cookie, `${name} deletion cookie is missing.`);
    const lower = cookie.toLowerCase();
    assert.ok(lower.startsWith(`${name}=`), `${name} deletion cookie is malformed.`);
    assert.ok(lower.includes("path=/"), `${name} deletion cookie has the wrong path.`);
    assert.ok(
      lower.includes("expires=thu, 01 jan 1970") || lower.includes("max-age=0"),
      `${name} cookie was not expired.`,
    );
  }
  console.log("Logout redirect and cookie clearing: PASS");

  requireNoSecretLeaks([health, home, login, dashboard, oauthStart, logout]);
  console.log("Server-only response leak check: PASS");
  console.log("Production HTTP smoke: PASS");
}

run().catch((error) => {
  console.error("Production HTTP smoke: FAIL");
  console.error(error instanceof Error ? error.message : "Unknown smoke-test failure.");
  process.exitCode = 1;
});
