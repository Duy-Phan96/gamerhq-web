# GamerHQ Web Security Policy

## Project status and support boundary

GamerHQ Web is currently an advanced Alpha. No tagged production release has been accepted yet.

Until the first release is accepted, `main` is a reviewed development baseline rather than a supported production version. After releases begin, each release note must identify the exact supported web commit/image and compatible GamerHQ Host API baseline. Do not infer support from a green branch or container build.

## Reporting a vulnerability

Do **not** open a public GitHub Issue containing:

- access tokens or refresh tokens;
- Discord client credentials;
- session or Host service secrets;
- authorization headers or cookie values;
- private Discord IDs, messages or server configuration;
- exploit steps that would expose an active environment.

Use GitHub private vulnerability reporting when it is available in the repository Security area. Otherwise contact the repository owner through a private channel and share only the minimum information needed to reproduce the issue safely.

A useful report includes:

- affected web version, commit or container image ID;
- affected route or workflow;
- expected and observed behavior;
- minimal reproduction steps using synthetic data;
- security impact and required privileges;
- whether credentials or private data may have been exposed;
- suggested mitigation, when known.

Do not include real production credentials. There is currently no published response-time or remediation SLA.

## Security architecture

### Browser boundary

The browser may receive:

- normal HTML, JavaScript and CSS;
- user-safe Host projections required by the selected server/Skill flow;
- an encrypted and authenticated HttpOnly session cookie.

The browser must not receive:

- `DISCORD_CLIENT_SECRET`;
- `GAMERHQ_HOST_API_SECRET`;
- raw Discord access or refresh tokens in React props or browser storage;
- the trusted Host authorized-guild header;
- private Host exceptions, socket details or internal service addresses.

No credential may use a `NEXT_PUBLIC_*` environment-variable name.

### Discord authentication and authorization

Discord OAuth runs through server-side route handlers with state and PKCE. A valid Discord identity does not grant access to every server.

OAuth token exchange, profile lookup and guild lookup use a bounded server-side timeout. Discord timeout and network failures are converted into stable user-safe states without exposing tokens, authorization headers, socket details or internal addresses. Discord HTTP 401 during guild lookup remains a distinct expired-session condition.

For each authorized flow, the server-side application:

1. resolves the signed-in user's manageable Discord guilds;
2. intersects them with guilds available to the GamerHQ Host;
3. sends only that trusted guild scope to the private Host API;
4. reauthorizes guild-scoped mutations before Host reads or writes.

### GamerHQ Host boundary

The GamerHQ Host remains authoritative for:

- connected Discord servers;
- Skill package availability;
- per-guild installation, configuration and enablement;
- Skill health and capabilities;
- Skill-owned configuration and Runtime behavior.

GamerHQ Web is a BFF/client. It must not create a second database or source of truth for those states.

The Host API must remain private, require Bearer service authentication and be reached through the accepted private network/proxy topology. The browser must never call it directly.

### Management and Marketplace boundary

- Management contracts are resolved from the authoritative schema on the server.
- Browser code cannot choose arbitrary Host Management contract IDs.
- Revision-safe writes must preserve conflict handling.
- Marketplace entries do not download executable code at runtime.
- Preview-only entries remain non-installable.
- Disabling a Skill must not delete Skill-owned configuration.

## Data handling

GamerHQ Web processes only the data needed for authentication and administration, which may include:

- Discord user ID, username and display name;
- Discord guild IDs, names and management permissions;
- Host-projected server metadata such as member count;
- Skill state, health, capabilities and schema-driven configuration values.

The application does not currently own a separate persistent product database. Session state is carried in the encrypted, authenticated cookie and cleared through logout or session expiry. Authoritative Skill and Discord state remains outside this repository.

Do not copy private ticket content, Discord messages, Skill credentials or complete Host responses into logs, test fixtures, screenshots, Issues or pull requests.

## Secret management

Production secrets must be supplied at runtime outside source control:

- `DISCORD_CLIENT_SECRET`;
- `SESSION_SECRET`;
- `GAMERHQ_HOST_API_SECRET`.

Operational rules:

- keep `.env.production` outside Git and restrict its filesystem permissions;
- use stable random secrets of the documented minimum length;
- do not print environment values during deployment or preflight;
- keep the Host API secret consistent on the accepted Host and web deployments;
- rotate a secret only through an explicit incident or planned change procedure;
- preserve the previous accepted application image independently from secret storage.

Rotating `SESSION_SECRET` invalidates all existing sealed sessions. A normal code rollback should keep it stable.

## Logging and evidence

Application, proxy and deployment evidence may record:

- public-safe release version and commit;
- container image ID;
- timestamp and high-level operation;
- stable user-safe error code;
- pass/fail results from documented checks.

It must not record:

- cookie values;
- bearer credentials;
- Discord OAuth codes or tokens;
- environment-file contents;
- private response bodies;
- full authorization headers;
- private Discord content;
- raw socket errors or internal addresses in user-visible responses.

## Incident response baseline

Keep the response proportional to the incident and preserve evidence without spreading sensitive data.

1. **Contain** — block the public reverse-proxy route or stop only the web container when possible. Do not stop, replace or repair the GamerHQ Host/database unless the Host is independently affected.
2. **Identify** — record the accepted web version, image ID, Host compatibility baseline, incident start time and affected credential/data class.
3. **Revoke or rotate** — rotate the specific compromised credential. Rotate the Host service secret on both sides; rotate the Discord client secret in Discord; invalidate affected sessions when Discord tokens or session material may be exposed.
4. **Patch and validate** — use a focused branch and pull request. Run the complete Web Checks, production image, security-header and container-side preflight gates.
5. **Recover** — deploy an accepted image or roll back to the previous accepted image. Keep Host data untouched by a web rollback.
6. **Verify** — repeat OAuth, unauthorized-guild, Marketplace, configuration and enable/disable smoke tests; inspect logs for continued exposure.
7. **Document** — record a private incident timeline and a sanitized public follow-up only when it does not expose users, credentials or active exploit details.

## Release security gates

Before an accepted release:

- complete `RELEASE_CHECKLIST.md`;
- run the production container preflight against the accepted private Host connection;
- verify HTTPS, secure cookies and security response headers;
- confirm Discord and Host timeout settings are within the supported range;
- test unauthorized guild rejection and controlled Host failure behavior;
- verify temporary Discord transport failures surface a user-safe state;
- verify no secret or private response body appears in logs;
- rehearse or verify rollback to the previous accepted image.

A successful CI run or liveness endpoint is not production acceptance.

## Known current limitations

- no accepted live Web release yet;
- single-instance deployment baseline;
- no external monitoring integration beyond liveness;
- repository branch protection still requires owner configuration under Issue #33;
- production environment acceptance and first release remain under Issue #34.
