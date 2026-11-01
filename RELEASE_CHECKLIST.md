# GamerHQ Web Release Checklist

Use this checklist for every reviewed GamerHQ Web release candidate.

A successful build, pull request, liveness check or preflight is not production acceptance. Do not tag, publish or deploy until the candidate identity and manual evidence are complete.

## 1. Candidate identity

- [ ] proposed version is recorded
- [ ] exact candidate commit SHA is recorded
- [ ] candidate comes from reviewed `main`
- [ ] candidate branch/tag contains no unrelated work
- [ ] compatible GamerHQ Host API version or accepted Host release is recorded
- [ ] included Marketplace catalog provenance is reviewed
- [ ] previous accepted web release/image is recorded for rollback

## 2. Automated evidence

For the exact candidate commit:

- [ ] deterministic `npm ci --no-audit --no-fund` passes
- [ ] `npm run lint` passes with zero warnings
- [ ] `npm run typecheck` passes
- [ ] `npm test` passes
- [ ] Discord timeout, transport-failure and expired-session regression tests pass
- [ ] production-preflight policy and Host-probe tests pass
- [ ] `npm run build` passes
- [ ] production Docker image builds
- [ ] production container starts as the non-root runtime user
- [ ] `/api/health` container smoke test passes
- [ ] expected immutable release identity is returned
- [ ] production security headers are present in the container response
- [ ] container-side production HTTP smoke passes
- [ ] home and login pages render expected owner-facing content
- [ ] unauthenticated dashboard access redirects only to local `/login`
- [ ] Discord OAuth start uses the expected HTTPS endpoint, callback, scopes and PKCE parameters
- [ ] OAuth attempt cookie is HttpOnly, Secure, SameSite=Lax, path-scoped and short-lived
- [ ] logout redirects locally and expires both authentication cookies
- [ ] Compose configuration renders with the intended private network
- [ ] container-side preflight passes against the isolated CI Host mock
- [ ] CI Host mock rejects an invalid bearer credential with HTTP 401
- [ ] authenticated empty-scope probe returns an empty `servers` array
- [ ] no secret value appears in build, test, HTTP-smoke or preflight logs

## 3. Configuration and security

- [ ] production domain is recorded
- [ ] HTTPS certificate is valid
- [ ] HTTP redirects to HTTPS
- [ ] reverse proxy targets only `127.0.0.1:3000`
- [ ] container port is not published on all interfaces
- [ ] `DISCORD_REDIRECT_URI` exactly matches the Discord application setting
- [ ] `DISCORD_API_TIMEOUT_MS` is within 1000–30000 ms
- [ ] `SESSION_SECRET` is stable, random and at least 32 characters
- [ ] Discord client secret is server-only
- [ ] Host API secret is server-only, stable and at least 32 characters
- [ ] no secret uses a `NEXT_PUBLIC_*` name
- [ ] `.env.production` is not committed and has restricted permissions
- [ ] `GAMERHQ_HOST_API_URL` uses the approved private Host origin, not container loopback
- [ ] Host API is reachable through the approved private network
- [ ] Host API is not newly exposed to the public internet
- [ ] `GAMERHQ_HOST_API_TIMEOUT_MS` is within 1000–30000 ms
- [ ] `GAMERHQ_WEB_VERSION` identifies the exact candidate and is not a placeholder
- [ ] CSP, frame denial, MIME protection, capability policy and referrer policy are present
- [ ] HSTS is present only on the production HTTPS deployment
- [ ] reverse proxy does not weaken or replace application security headers
- [ ] owner-run `node scripts/production-http-smoke.mjs` passes inside the exact candidate container
- [ ] owner-run `node scripts/production-preflight.mjs` passes inside the exact candidate container
- [ ] HTTP-smoke and preflight output contain no credential, response body, socket detail or private address

## 4. Manual acceptance

Using a controlled Discord account and test server:

- [ ] public origin loads over HTTPS
- [ ] Discord login and callback succeed
- [ ] session cookie is Secure and HttpOnly
- [ ] manageable, Host-connected servers are listed
- [ ] expired/invalid Discord sessions return to a user-safe sign-in state
- [ ] Discord transport failures do not expose token, socket or internal-address details
- [ ] unauthorized guild URL is rejected
- [ ] server dashboard loads live Host state
- [ ] My Skills loads
- [ ] Marketplace loads
- [ ] preview-only Skill cannot be installed
- [ ] available Host package can be added to the test server
- [ ] generic configuration can be read and saved
- [ ] stale revision produces a conflict/review state
- [ ] unconfigured Skill cannot be enabled
- [ ] missing-capability Skill cannot be enabled
- [ ] configured compatible Skill can be enabled and disabled
- [ ] disabling preserves configuration
- [ ] a controlled Host outage times out and shows a user-safe error state
- [ ] Host recovery restores the normal flow without changing web configuration
- [ ] container restart does not change the release identity
- [ ] production HTTP smoke passes again after restart
- [ ] production preflight passes again after restart
- [ ] core flow still works after restart
- [ ] application and proxy logs contain no unexpected error, internal address or secret value

## 5. Release decision

Choose exactly one state:

- [ ] `BLOCKED`
- [ ] `READY FOR MANUAL ACCEPTANCE`
- [ ] `ACCEPTED FOR RELEASE`
- [ ] `RELEASED`
- [ ] `ROLLED BACK`

Record:

```text
Version:
Candidate SHA:
Container image ID:
Host compatibility:
Private network contract:
HTTP smoke result:
Preflight result:
Previous accepted version:
Decision:
Decision reason:
Accepted by:
Acceptance date:
```

## 6. Tag and release notes

Only after `ACCEPTED FOR RELEASE`:

- [ ] move accepted entries from `CHANGELOG.md` Unreleased to a dated version section
- [ ] create the matching immutable Git tag
- [ ] create GitHub release notes or an explicitly marked pre-release
- [ ] include exact commit and container image identity
- [ ] include Host API compatibility
- [ ] include private-network, HTTP-smoke and preflight evidence without secret values
- [ ] include known limitations
- [ ] include rollback identity and instructions
- [ ] leave unfinished changes under Unreleased

## 7. Deployment and rollback readiness

- [ ] accepted image exists before changing the running container
- [ ] previous accepted image remains available
- [ ] reverse-proxy configuration has a recoverable previous version
- [ ] deployment commands target the accepted image only
- [ ] health check passes after deployment
- [ ] security-header check passes after deployment
- [ ] container-side production HTTP smoke passes after deployment
- [ ] container-side production preflight passes after deployment
- [ ] manual smoke checks pass after deployment
- [ ] rollback has been rehearsed or verified for this environment
- [ ] health check, production HTTP smoke and production preflight pass on the rollback image
- [ ] no Host data migration, repair or Skill deployment is inferred from the web release

## 8. Closeout

- [ ] release state is documented in the GitHub release
- [ ] project status is updated if the milestone materially changed
- [ ] completed release issues are closed
- [ ] remaining risks have issues with priority and acceptance criteria
- [ ] no production credential or environment file entered source control
