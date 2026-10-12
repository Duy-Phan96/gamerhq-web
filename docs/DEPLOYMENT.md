# GamerHQ Web Deployment

## Status

This document defines the first supported **deployment baseline** for GamerHQ Web.

It does not record a production deployment. A green pull request or successful container build is not production acceptance.

## Initial Alpha deployment decision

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

Discord OAuth redirects the browser back to the public HTTPS origin. OAuth token exchange, session sealing and Host API requests remain server-side inside GamerHQ Web.

## Trust boundaries

- The browser receives a secure session cookie, not Discord or Host service credentials.
- `DISCORD_CLIENT_SECRET`, `SESSION_SECRET` and `GAMERHQ_HOST_API_SECRET` are server-only.
- No secret may use a `NEXT_PUBLIC_*` name.
- The Host API should not be published to the internet solely for this deployment.
- The web container should reach the Host API through an existing private Docker network and service DNS name.
- The reverse proxy is the only intended public entrypoint.
- The Host remains authoritative for server access, Skill state, configuration and health.

## Repository deployment assets

- `Dockerfile` — multi-stage production image using Next.js standalone output;
- `next.config.ts` — enables `output: "standalone"`;
- `docker-compose.example.yml` — loopback-only single-container example;
- `.dockerignore` — excludes source-control metadata, local dependencies and environment files;
- `.env.example` — names required runtime variables without real values;
- `/api/health` — public liveness endpoint with no Host data or secrets;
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

Required values:

| Variable | Requirement |
| --- | --- |
| `DISCORD_CLIENT_ID` | Discord OAuth application client ID |
| `DISCORD_CLIENT_SECRET` | Discord OAuth application secret |
| `DISCORD_REDIRECT_URI` | Exact public HTTPS callback URL |
| `SESSION_SECRET` | Stable random secret, at least 32 characters |
| `GAMERHQ_HOST_API_URL` | Private Host API URL reachable from the container |
| `GAMERHQ_HOST_API_SECRET` | Must match the accepted Host configuration |
| `GAMERHQ_WEB_VERSION` | Accepted web tag or immutable commit identifier |

Production callback format:

```text
https://<web-domain>/api/auth/discord/callback
```

The value must exactly match the redirect configured in the Discord Developer Portal.

For a shared Docker network, `GAMERHQ_HOST_API_URL` should normally use the Host service DNS name, for example:

```text
http://gamerhq:8080
```

Do not use `127.0.0.1` for another container. Inside the web container, it refers to the web container itself.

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

## Reverse proxy requirements

The reverse proxy must:

- terminate HTTPS;
- proxy only to `127.0.0.1:3000`;
- preserve the original `Host` header;
- forward the original protocol through `X-Forwarded-Proto`;
- apply reasonable request-size, timeout and rate limits;
- avoid caching authenticated HTML or API responses;
- redirect plain HTTP to HTTPS;
- expose `/api/health` only if external monitoring needs it.

Do not publish container port `3000` directly on all interfaces.

## Manual acceptance

After the container is healthy behind HTTPS, perform the following with a controlled Discord account and test server:

1. Open the public web origin over HTTPS.
2. Complete Discord login and callback.
3. Confirm the session cookie is Secure and HttpOnly.
4. Confirm only manageable, Host-connected servers appear.
5. Confirm an unauthorized guild URL is rejected.
6. Open My Skills and Marketplace for an authorized server.
7. Confirm preview-only entries remain non-installable.
8. Confirm an available Host package can be added to the test server.
9. Read and save a generic Skill configuration.
10. Confirm stale revision handling does not overwrite newer state.
11. Confirm configure-before-enable and missing-capability blocks.
12. Enable and disable a configured Skill.
13. Restart the web container and repeat login/session and core navigation checks.
14. Review logs for errors and verify that no secret values are printed.
15. Confirm the previous accepted web image is still available for rollback.

Record the exact tag, commit, image ID, Host API compatibility and acceptance result in the release notes.

## Release procedure

1. Select an immutable candidate commit from reviewed `main`.
2. Confirm all automated Web Checks are green for that exact commit.
3. Complete `RELEASE_CHECKLIST.md`.
4. Build and manually accept the exact candidate in the controlled environment.
5. Update `CHANGELOG.md` with the accepted version and date.
6. Create the matching Git tag and GitHub pre-release or release.
7. Deploy that exact tag/image to the approved environment.
8. Record rollback identity and acceptance evidence.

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
```

Then repeat the OAuth and core workflow smoke tests.

Keep `SESSION_SECRET` stable during normal rollback. Replacing it invalidates existing sealed sessions. Do not rotate Discord or Host credentials merely to roll back application code unless a credential incident requires rotation.

GamerHQ Web does not own the Host database. A web rollback must not replace, migrate or repair Host data automatically.

## Known limits of the first Alpha baseline

- single web instance;
- no automated production deployment;
- no automatic tag or release creation;
- no shared multi-instance Next.js cache;
- no production monitoring integration beyond the liveness endpoint;
- domain, reverse proxy and actual private network remain owner-controlled infrastructure decisions;
- branch protection remains a repository-owner setting tracked separately.
