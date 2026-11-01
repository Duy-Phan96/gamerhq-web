# Production HTTP Smoke

## Purpose

`production-http-smoke.mjs` validates the public pages and unauthenticated authentication boundaries of the **running production image**.

It complements, but does not replace:

- `/api/health` liveness;
- `production-preflight.mjs` for private Host authentication and configuration;
- real Discord OAuth callback acceptance;
- guild authorization, Marketplace and Skill-management acceptance;
- HTTPS reverse-proxy and rollback checks.

The script is read-only. It does not call the Discord token endpoint, does not call a mutating Host API, and does not change a Discord server or Host database.

## Run inside the exact candidate container

After the candidate container is healthy:

```bash
docker compose -f docker-compose.example.yml exec -T \
  -e GAMERHQ_WEB_PUBLIC_ORIGIN=http://127.0.0.1:3000 \
  -e GAMERHQ_WEB_EXPECTED_VERSION="$GAMERHQ_WEB_VERSION" \
  gamerhq-web \
  node scripts/production-http-smoke.mjs
```

The default origin is already `http://127.0.0.1:3000`, so the explicit origin is included mainly to make the acceptance evidence clear.

To exercise the public reverse-proxy route from inside the container, provide the accepted HTTPS origin instead:

```bash
docker compose -f docker-compose.example.yml exec -T \
  -e GAMERHQ_WEB_PUBLIC_ORIGIN=https://<accepted-web-hostname> \
  -e GAMERHQ_WEB_EXPECTED_VERSION="$GAMERHQ_WEB_VERSION" \
  gamerhq-web \
  node scripts/production-http-smoke.mjs
```

Use the public-origin form only when the container can resolve and reach that hostname. A VPS or provider that does not support its own public-address hairpin path may require the internal-origin smoke plus separate browser/proxy checks.

## What it verifies

The script checks:

- `/api/health` returns the exact expected candidate identity;
- CSP, frame denial, MIME protection and production HSTS are present;
- the home page renders expected product copy;
- the login page renders expected sign-in and safe session-expired guidance;
- unauthenticated `/dashboard` access redirects only to local `/login`;
- Discord OAuth start redirects to the official HTTPS authorization endpoint;
- OAuth parameters contain the configured client ID, exact callback, scopes, state and PKCE challenge;
- no OAuth client secret parameter is exposed;
- the OAuth attempt cookie is HttpOnly, Secure, SameSite=Lax, path-scoped and short-lived;
- logout returns a local `303` redirect and expires both authentication cookies;
- inspected bodies and headers do not contain the configured Discord client secret, session secret or Host service secret.

## Expected output

```text
Health identity and security headers: PASS
Public home and login pages: PASS
Unauthenticated dashboard redirect: PASS
Discord OAuth redirect and attempt cookie: PASS
Logout redirect and cookie clearing: PASS
Server-only response leak check: PASS
Production HTTP smoke: PASS
```

The script intentionally prints no cookie values, tokens, secrets, response bodies, socket errors or private Host API addresses.

## Failure handling

A failure means the exact image has not passed the HTTP/authentication-boundary gate.

Do not:

- tag the candidate;
- mark it accepted for release;
- weaken cookie or redirect assertions;
- disable HTTPS or secure-cookie behavior;
- bypass the failure with a different image than the one under review.

Inspect the stable failure message, container logs and the relevant route. Correct the repository on a focused branch and rerun the complete Web Checks pipeline.

## Relationship to manual acceptance

Passing this script does **not** prove:

- public certificate validity or HTTP-to-HTTPS redirect behavior when run against the internal origin;
- successful Discord authorization-code exchange;
- a valid authenticated session;
- real manageable-guild resolution;
- private Host API connectivity;
- Marketplace installation or Skill mutations;
- restart and rollback behavior.

Those remain explicit items in `RELEASE_CHECKLIST.md` and `docs/DEPLOYMENT.md`.

## Rollback evidence

After switching to a rollback image, rerun both container-side checks:

```bash
docker compose -f docker-compose.example.yml exec -T \
  gamerhq-web \
  node scripts/production-http-smoke.mjs

docker compose -f docker-compose.example.yml exec -T \
  gamerhq-web \
  node scripts/production-preflight.mjs
```

Both must report `PASS`, and `/api/health` must identify the rollback image rather than the rejected candidate.
