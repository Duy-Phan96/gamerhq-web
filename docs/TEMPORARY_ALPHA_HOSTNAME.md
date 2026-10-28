# Temporary HTTPS Hostname for the First Web Alpha Test

## Purpose

This runbook provides an **optional, temporary** way to perform the first controlled GamerHQ Web Alpha test before the owner has selected a permanent domain.

It does not change the target architecture:

```text
Browser
  → public HTTPS reverse proxy
  → gamerhq-web on 127.0.0.1:3000
  → private Docker network
  → GamerHQ Host Web API
```

The Host API remains private. Only the HTTPS reverse proxy is public.

## When to use this option

Use this path only when:

- the accepted GamerHQ Host release provides the reviewed private Web API connection;
- the exact gamerhq-web candidate has green Web Checks;
- the owner wants a controlled Alpha test before choosing a permanent domain;
- ports 80 and 443 can reach the VPS reverse proxy;
- the Discord OAuth application can be updated with the exact temporary callback.

Do not use it to bypass Host acceptance, private networking, TLS, secure cookies or the normal release checklist.

## Temporary DNS name

A public wildcard-DNS service such as `sslip.io` or `nip.io` can resolve a hostname containing the VPS public IPv4 address back to that address without creating a DNS record.

Example format:

```text
gamerhq-web.<public-ip-with-dashes>.sslip.io
```

For the example address `203.0.113.10`, the hostname would be:

```text
gamerhq-web.203-0-113-10.sslip.io
```

Do not copy the example address into production configuration.

Verify the selected hostname resolves to the intended VPS before configuring OAuth:

```bash
export GAMERHQ_WEB_HOSTNAME=gamerhq-web.<public-ip-with-dashes>.sslip.io
getent ahostsv4 "$GAMERHQ_WEB_HOSTNAME"
```

Stop if the result does not match the intended public VPS address.

## Important limitations

This is suitable only for controlled Alpha testing:

- the DNS zone is operated by a third party;
- the hostname is derived from the public IP and is not a permanent product identity;
- public certificate issuance for shared wildcard-DNS zones can be rate-limited;
- the hostname must be replaced when the VPS public IP changes;
- availability and DNS behavior are outside GamerHQ ownership.

If certificate issuance fails, do not disable HTTPS, secure cookies or certificate validation. Use an owner-controlled domain instead, or retry later with the alternate supported wildcard-DNS service.

## HTTPS reverse proxy

Caddy is a simple supported option because it can obtain and renew a publicly trusted certificate for a qualifying public hostname and redirect HTTP to HTTPS.

Example Caddyfile entry:

```caddyfile
{$GAMERHQ_WEB_HOSTNAME} {
    reverse_proxy 127.0.0.1:3000
}
```

Requirements:

- the hostname resolves to this VPS;
- ports 80 and 443 are reachable externally;
- Caddy can bind to those ports;
- Caddy storage is persistent and writable;
- the existing proxy configuration is backed up before modification;
- the proxy must preserve GamerHQ Web security headers rather than replacing them with weaker values.

Do not proxy the internal Host API and do not publish Host port `8080`.

## Discord OAuth callback

Register this exact callback in the Discord Developer Portal:

```text
https://<temporary-hostname>/api/auth/discord/callback
```

Use the identical value in `.env.production`:

```text
DISCORD_REDIRECT_URI=https://<temporary-hostname>/api/auth/discord/callback
```

The callback must have:

- HTTPS;
- no query string;
- no fragment;
- no alternate path;
- no extra trailing slash.

Do not weaken the application to permit an HTTP production callback.

## Deployment sequence

Complete these steps only after the Host handoff has returned an accepted private network contract and internal Host URL.

1. Record the exact gamerhq-web candidate commit, version and image identity.
2. Verify the temporary hostname resolves to the VPS.
3. Register the exact HTTPS callback in Discord.
4. Configure `.env.production` without printing or committing secrets.
5. Set the accepted private Host URL and matching service secret.
6. Build and start the exact web candidate on loopback.
7. Configure the reverse proxy for the temporary hostname.
8. Verify `/api/health` over public HTTPS.
9. Run the container-side production preflight.
10. Complete the manual OAuth, guild authorization, Marketplace and Skill-management acceptance checklist.
11. Record the temporary-hostname dependency in the release evidence.

The existence of a working temporary URL does not make the candidate a production release.

## Acceptance checks

At minimum verify:

```text
HTTPS certificate valid
HTTP redirects to HTTPS
/api/health returns the exact candidate identity
Discord OAuth callback succeeds
session cookie is Secure and HttpOnly
only authorized Host-connected guilds appear
Host API remains unreachable from the public internet
invalid Host service authentication returns 401
production preflight passes
no secret or private address is exposed to the browser
```

## Transition to a permanent domain

When an owner-controlled domain is selected:

1. add the permanent DNS record;
2. configure the reverse proxy for the permanent hostname;
3. register the permanent callback in Discord;
4. update `DISCORD_REDIRECT_URI`;
5. restart the exact accepted web image;
6. rerun production preflight and OAuth acceptance;
7. remove the temporary callback and temporary reverse-proxy site;
8. update release notes and operational documentation.

Keep `SESSION_SECRET` stable during the hostname transition unless a credential incident requires rotation. Replacing it invalidates existing sealed sessions.

## Rollback

To stop the temporary Alpha environment:

1. stop the gamerhq-web container;
2. restore or remove the temporary reverse-proxy site;
3. remove the temporary Discord callback;
4. verify the GamerHQ Host/Bot remains healthy;
5. leave the Host database and Skill state unchanged.

A web rollback or temporary-hostname removal must never replace, migrate or repair Host data automatically.
