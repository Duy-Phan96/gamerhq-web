# GamerHQ Web Deployment

## Status

This document defines the first supported **deployment baseline** for GamerHQ Web.

It does not record a production deployment. A green pull request, successful container build, healthy liveness endpoint or successful preflight is not production acceptance.

## Initial Alpha deployment decision

The isolated staging profile is `docker-compose.staging.yml`. It runs an
immutable Web image as UID 1001, binds VPS loopback port 13000, and uses only
the existing `gamerhq-staging-private` network to reach
`http://gamerhq-staging:8080`. It has no Host database mount. The process has
a 256 MiB memory limit, half a CPU and bounded logs. Check actual VPS headroom
before activating it alongside the staging Host.

Use `.env.staging.example` for staging settings. The approved HTTPS reverse
proxy routes to `127.0.0.1:13000`. The OAuth application and session secret are
dedicated to staging. The Web service uses the existing staging Host's API
secret, which stays within trusted runtime configuration. Keep Host port 8080
private. The approved staging Web deployment identity will need access only to
this Compose project and the existing private network. The current restricted
VPS controller can operate the staging bot and its Skill releases. A separate
owner-approved Web workload path is required for live activation.

CI starts the Web staging Compose project on a disposable runner with the
actual Host API and Runtime, two synthetic Discord guilds and a temporary
SQLite database. It exercises install, configuration, stale revisions,
enable/disable and tenant isolation. It also checks the Web HTTP and OAuth
redirect boundaries. A successful run exports the tested image, source commit,
image ID and checksums as a staging artifact. Verify all entries in
`SHA256SUMS`, load the archive on the approved staging target and compare
the loaded image ID before selecting it in the staging profile.
Live TLS, OAuth login, permissions, and restart and rollback acceptance remain
separate checks on the approved staging origin.

The first controlled Alpha target is:

- one self-hosted GamerHQ Web container;
- a public HTTPS reverse proxy in front of the container;
- the web container bound only to VPS loopback;
- a private Docker network between GamerHQ Web and the GamerHQ Host Web API;
- server-only Discord and Host credentials supplied at runtime;
- an immutable accepted tag or commit used as the deployment identity.

This model is intentionally small. It keeps the Host API and its service secret outside browser code and avoids requiring a publicly reachable Host API.

A managed Next.js platform may be evaluated later if it can reach the Host API through an explicitly approved private connection or a separately hardened public API boundary.

## Architecture

```text
Browser
   |
   | HTTPS
   v
Reverse proxy / TLS termination
   |
   | http://127.0.0.1:3000
   v
GamerHQ Web container
   |
   | private Docker network
   v
GamerHQ Host Web API
```

Discord OAuth redirects the browser back to the public HTTPS origin. OAuth token exchange, session sealing, Discord guild lookup and Host API requests remain server-side inside GamerHQ Web.

## Trust and failure boundaries

- The browser receives a secure session cookie, not Discord or Host service credentials.
- `DISCORD_CLIENT_SECRET`, `SESSION_SECRET` and `GAMERHQ_HOST_API_SECRET` are server-only.
- No secret may use a `NEXT_PUBLIC_*` name.
- Discord token, profile and guild requests have a finite timeout; a stalled Discord API must not hold login or dashboard requests open indefinitely.
- Discord network and timeout failures are normalized to user-safe states without token, authorization-header, socket or address details.
- The Host API must not be published to the internet solely for this deployment.
- The web container reaches the Host API through a private Docker network and service DNS name.
- Trusted Host requests have a finite timeout; a stalled Host must not hold web requests open indefinitely.
- Host network and timeout failures are normalized to user-safe messages without socket, address or secret details.
- The reverse proxy is the only intended public entrypoint.
- The Host remains authoritative for server access, Skill state, configuration and health.
- `/api/health` remains a liveness check and does not call Discord or the Host.
- The production preflight is an owner-run container command, not a browser-facing readiness endpoint.

## Browser security policy

Production responses include an application-owned baseline:

- Content Security Policy for the current same-origin BFF model;
- frame denial;
- MIME-sniffing protection;
- restricted referrer data;
- restricted browser capabilities;
- same-origin opener/resource policy;
- HSTS in production builds.

The reverse proxy still owns HTTPS termination and HTTP-to-HTTPS redirects. Do not weaken or overwrite application response headers with a less restrictive proxy configuration. HSTS is intentionally absent from local development.

## Repository deployment assets

- `Dockerfile` — multi-stage production image using Next.js standalone output;
- `next.config.ts` — standalone output and production response headers;
- `docker-compose.example.yml` — loopback-only single-container example;
- `.dockerignore` — excludes source-control metadata, local dependencies and environment files;
- `.env.example` — names required runtime variables without real values;
- `/api/health` — public liveness endpoint with no Host data or secrets;
- `scripts/production-preflight.mjs` — private container-side configuration, authentication and Host contract probe;
- `RELEASE_CHECKLIST.md` — release evidence and manual acceptance gates.

## Prerequisites

The deployment host needs:

- Docker Engine with Compose support;
- an HTTPS reverse proxy such as nginx, Caddy or an equivalent service;
- an existing private Docker network shared with the accepted GamerHQ Host deployment;
- a Discord OAuth application with the exact production callback registered;
- an accepted GamerHQ Host Web API deployment compatible with `/api/v1`;
- the Host-side web API service secret;
- a DNS name pointing to the reverse proxy.

## Required runtime environment

Create `.env.production` from `.env.example`. Never commit it.

```bash
cp .env.example .env.production
chmod 600 .env.production
```

| Variable | Requirement |
| --- | --- |
| `DISCORD_CLIENT_ID` | Discord OAuth application client ID |
| `DISCORD_CLIENT_SECRET` | Discord OAuth application secret |
| `DISCORD_REDIRECT_URI` | Exact public HTTPS callback URL |
| `DISCORD_API_TIMEOUT_MS` | Optional, 1000–30000 ms; default 10000 |
| `SESSION_SECRET` | Stable random secret, at least 32 characters |
| `GAMERHQ_HOST_API_URL` | Private Host API origin reachable from the container; no loopback/path/query |
| `GAMERHQ_HOST_API_SECRET` | At least 32 characters and identical to the accepted Host configuration |
| `GAMERHQ_HOST_API_TIMEOUT_MS` | Optional, 1000–30000 ms; default 10000 |
| `GAMERHQ_WEB_VERSION` | Accepted web tag or immutable commit identifier; no placeholder |

Production callback format:

```text
https://<web-domain>/api/auth/discord/callback
```

The value must exactly match the redirect configured in the Discord Developer Portal. The production preflight rejects HTTP, credentials, query parameters, fragments and alternate callback paths.

For a shared Docker network, `GAMERHQ_HOST_API_URL` should normally use the Host service DNS name, for example:

```text
http://gamerhq:8080
```

Do not use `127.0.0.1`, `localhost` or another loopback address for a separate Host container. Inside the web container, loopback refers to the web container itself and the production preflight rejects it.

## Prepare the private network

Identify the existing Docker network used by the accepted Host deployment:

```bash
docker network ls
```

Export its exact name for Compose interpolation:

```bash
export GAMERHQ_PRIVATE_NETWORK=<existing-private-network>
```

Do not create a second production Host or attach the web container to an unrelated public network.

## Build an immutable candidate

Deploy only an accepted tag or exact commit. Do not deploy a moving feature branch.

```bash
git fetch --tags --prune
git checkout <accepted-tag-or-commit>
export GAMERHQ_WEB_VERSION=<accepted-tag-or-commit>
docker compose -f docker-compose.example.yml config
docker compose -f docker-compose.example.yml build --pull
```

The same `GAMERHQ_WEB_VERSION` is embedded into the image and supplied at runtime so `/api/health` identifies the candidate.

## Start or update the container

```bash
docker compose -f docker-compose.example.yml up -d
docker compose -f docker-compose.example.yml ps
docker compose -f docker-compose.example.yml logs --tail=100 gamerhq-web
curl --fail --silent http://127.0.0.1:3000/api/health
```

Expected health shape:

```json
{"status":"ok","service":"gamerhq-web","version":"<accepted-identifier>"}
```

The health route is a **liveness** check only. It intentionally does not prove Discord OAuth, Host connectivity, authorization or Skill management.

## Run the container-side production preflight

Run the preflight only after the exact candidate container and accepted Host API are attached to the approved private network:

```bash
docker compose -f docker-compose.example.yml exec -T \
  gamerhq-web \
  node scripts/production-preflight.mjs
```

Expected safe evidence:

```text
Configuration validation: PASS
Host invalid-credential rejection: PASS
Host authenticated empty-scope contract probe: PASS
Release identity: <accepted-identifier>
Production preflight: PASS
```

The preflight verifies that:

- production environment values are present and structurally safe;
- the Discord callback is the exact HTTPS callback path;
- the Discord request timeout is bounded;
- session and Host service secrets satisfy the minimum length without printing them;
- the web release identity is not a placeholder;
- the Host URL is a container-reachable private origin rather than loopback;
- the Host timeout is bounded;
- an intentionally invalid bearer credential receives HTTP 401;
- the configured bearer credential can call `GET /api/v1/me/servers`;
- an empty trusted guild scope returns an empty `servers` array.

It never prints credential values, response bodies, socket errors or private addresses. It does not call Discord and therefore does not prove public HTTPS, Discord OAuth, real guild authorization, Skill management or rollback. Those remain manual acceptance work.

## Reverse proxy requirements

The reverse proxy must:

- terminate HTTPS;
- redirect plain HTTP to HTTPS;
- proxy only to `127.0.0.1:3000`;
- preserve the original `Host` header;
- forward the original protocol through `X-Forwarded-Proto`;
- apply reasonable request-size, timeout and rate limits;
- avoid caching authenticated HTML or API responses;
- preserve the application security headers;
- expose `/api/health` only if external monitoring needs it.

Do not publish container port `3000` directly on all interfaces.

## Manual acceptance

After the liveness check and production preflight pass, perform the following with a controlled Discord account and test server:

1. Open the public web origin over HTTPS.
2. Confirm production responses include CSP, frame denial, MIME protection and HSTS.
3. Complete Discord login and callback.
4. Confirm the session cookie is Secure and HttpOnly.
5. Confirm only manageable, Host-connected servers appear.
6. Confirm an expired or invalid Discord session returns to a user-safe sign-in state.
7. Confirm an unauthorized guild URL is rejected.
8. Open My Skills and Marketplace for an authorized server.
9. Confirm preview-only entries remain non-installable.
10. Confirm an available Host package can be added to the test server.
11. Read and save a generic Skill configuration.
12. Confirm stale revision handling does not overwrite newer state.
13. Confirm configure-before-enable and missing-capability blocks.
14. Enable and disable a configured Skill.
15. Temporarily block or stop only the test Host API path and confirm the web request fails within the configured timeout with a user-safe state; then restore it.
16. Restart the web container, rerun the production preflight and repeat login/session and core navigation checks.
17. Review logs for errors and verify that no Discord token, secret, socket or internal-address detail is printed to users.
18. Confirm the previous accepted web image is still available for rollback.

Record the exact tag, commit, image ID, Host API compatibility and acceptance result in the release notes.

## Release procedure

1. Select an immutable candidate commit from reviewed `main`.
2. Confirm all automated Web Checks are green for that exact commit.
3. Complete `RELEASE_CHECKLIST.md`.
4. Build the exact candidate and run its container-side production preflight.
5. Manually accept the exact candidate in the controlled environment.
6. Update `CHANGELOG.md` with the accepted version and date.
7. Create the matching Git tag and GitHub pre-release or release.
8. Deploy that exact tag/image to the approved environment.
9. Record rollback identity and acceptance evidence.

A web release is independent from GamerHQ Host and external Skill releases. Compatibility must be recorded explicitly; no other repository is promoted automatically.

## Rollback

Before every accepted update, record:

- current web tag and commit;
- current image ID;
- new candidate tag and commit;
- Host API version/compatibility baseline;
- the stable runtime secret set;
- the reverse-proxy configuration version.

Rollback uses the previous accepted image. Do not rebuild an old tag with newer dependencies.

```bash
export GAMERHQ_WEB_VERSION=<previous-accepted-version>
docker image inspect gamerhq-web:${GAMERHQ_WEB_VERSION}
docker compose -f docker-compose.example.yml up -d --no-build
docker compose -f docker-compose.example.yml ps
curl --fail --silent http://127.0.0.1:3000/api/health
docker compose -f docker-compose.example.yml exec -T \
  gamerhq-web \
  node scripts/production-preflight.mjs
```

Then repeat the OAuth and core workflow smoke tests.

Keep `SESSION_SECRET` stable during normal rollback. Replacing it invalidates existing sealed sessions. Do not rotate Discord or Host credentials merely to roll back application code unless a credential incident requires rotation.

GamerHQ Web does not own the Host database. A web rollback must not replace, migrate or repair Host data automatically.

## Known limits of the first Alpha baseline

- single web instance;
- no automated production deployment;
- no automatic tag or release creation;
- no shared multi-instance Next.js cache;
- no public dependency-aware readiness endpoint;
- preflight is owner-run evidence, not continuous monitoring;
- no production monitoring integration beyond the liveness endpoint;
- domain, reverse proxy and actual private network remain owner-controlled infrastructure decisions;
- branch protection remains a repository-owner setting tracked separately.
