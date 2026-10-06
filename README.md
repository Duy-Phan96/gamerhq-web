# GamerHQ Web

User-facing web dashboard and Skill Marketplace for the GamerHQ Skill Platform.

## Prototype goals

- Discord account sign-in
- My Servers
- server-scoped My Skills
- Skill Marketplace
- Available / Installed / Enabled / Configured / Healthy states
- generic Skill configuration renderer driven by GamerHQ Management UI Schema V1

The web application is a client of GamerHQ host/platform APIs. It must not import
private Skill implementation code or create a second Skill configuration source
of truth.

## Status

Early architecture prototype. The first slice uses typed mock host data so the
information architecture and generic schema renderer can be built before live
Discord OAuth and GamerHQ Host API endpoints are connected.
