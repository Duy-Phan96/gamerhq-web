#!/usr/bin/env bash
# Sends one request to the website release program on the server. Used only by
# .github/workflows/website-release.yml. RELEASE_ACCESS is the block that
# install.sh in the GamerHQ repository printed once: host, port, hostkey, key.
set -euo pipefail
umask 077

fail() { echo "WEBSITE_RELEASE_FAILED: $*" >&2; exit 1; }
[[ $# == 4 && "$1" =~ ^(staging|production)$ && "$2" =~ ^(status|deploy|rollback)$ && "$3" =~ ^[0-9a-f]{40}$ ]] || fail 'unexpected request'
[[ -n "${RELEASE_ACCESS:-}" ]] || fail 'the secret GAMERHQ_WEB_RELEASE_ACCESS is missing (docs/WEBSITE_RELEASE.md)'

work="$(mktemp -d)"
trap 'rm -rf -- "$work"' EXIT
access="$(tr -d '\r' <<< "$RELEASE_ACCESS")"
value() { sed -n "s/^$1 //p" <<< "$access" | head -1; }
host="$(value host)"
port="$(value port)"
hostkey="$(value hostkey)"
[[ "$host" =~ ^[0-9A-Za-z.:-]+$ && "$host" != -* && "$port" =~ ^[0-9]{1,5}$ && "$hostkey" =~ ^ssh-ed25519\ [A-Za-z0-9+/=]+$ ]] || fail 'the secret is incomplete'
sed -n '/^-----BEGIN OPENSSH PRIVATE KEY-----$/,/^-----END OPENSSH PRIVATE KEY-----$/p' <<< "$access" > "$work/key"
ssh-keygen -y -P '' -f "$work/key" >/dev/null 2>&1 || fail 'the key in the secret is incomplete'
printf 'gamerhq-web-host %s\n' "$hostkey" > "$work/known_hosts"

request="$1 $2"
input=/dev/null
if [[ "$2" == deploy ]]; then
    input="$4"
    request="$1 deploy $3 $(sha256sum "$input" | cut -d' ' -f1)"
fi
echo "Sending $(du -h "$(readlink -f "$input")" | cut -f1) to the server at $(date -u +%T) UTC"
ssh -F /dev/null -T -p "$port" -i "$work/key" -o BatchMode=yes -o IdentitiesOnly=yes \
    -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$work/known_hosts" -o GlobalKnownHostsFile=/dev/null \
    -o HostKeyAlias=gamerhq-web-host -o HostKeyAlgorithms=ssh-ed25519 -o ConnectTimeout=20 \
    -o ServerAliveInterval=15 -o LogLevel=ERROR "gamerhq-web-release@$host" "$request" < "$input" \
    || fail 'the server refused or stopped the request, see the line above'
