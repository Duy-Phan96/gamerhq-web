# gamerhq-web repository instructions

This repository owns the GamerHQ web client and web UX. It consumes public GamerHQ Host/API contracts and must not become a second source of truth for Skill installation, enablement or Skill-owned configuration.

## Repository ownership and handoffs

This repository owns only the GamerHQ web client and web UX.

- Release the web application independently.
- Consume public GamerHQ Host/API contracts; do not modify GamerHQ Host or Skill repositories from this project.
- If a required Host API is missing, document the need and produce a handoff prompt for the GamerHQ repository.
- The receiving repository decides if and how to implement the requested public contract.
- Do not create a second source of truth for Host/Skill state.
