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
if [[ "$2" == deploy ]]; then
    input="$4"
    request="$1 deploy $3 $(sha256sum "$input" | cut -d' ' -f1)"
fi
connect() {
    ssh -F /dev/null -T -p "$port" -i "$work/key" -o BatchMode=yes -o IdentitiesOnly=yes \
        -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$work/known_hosts" -o GlobalKnownHostsFile=/dev/null \
        -o HostKeyAlias=gamerhq-web-host -o HostKeyAlgorithms=ssh-ed25519 -o ConnectTimeout=20 \
        -o ServerAliveInterval=15 -o LogLevel=ERROR "gamerhq-web-release@$host" "$request"
}
refused='the server refused or stopped the request, see the line above'
if [[ "$2" != deploy ]]; then
    connect < /dev/null || fail "$refused"
    exit 0
fi

# The speed from GitHub to the server differs a lot between connections. A slow upload is cut off and started again on a
# new connection. That is safe: the server starts nothing before the whole archive has arrived and its checksum fits.
# The last try may take as long as it needs.
TOO_SLOW=75
# send FILE TRY: writes the file to stdout, and ends with TOO_SLOW when too little of it is gone after a minute.
send() {
    python3 -I -c '
import os, sys, threading
path, last, seconds, least, code = sys.argv[1], sys.argv[2] == "4", *map(int, sys.argv[3:])
sent = 0
def check():
    if sent < least:
        os._exit(code)
timer = threading.Timer(seconds, check)
timer.daemon = True
if not last:
    timer.start()
with open(path, "rb") as archive:
    while block := archive.read(65536):
        while block:
            written = os.write(1, block)
            sent += written
            block = block[written:]
timer.cancel()
' "$1" "$2" "${UPLOAD_CHECK_SECONDS:-60}" "${UPLOAD_MIN_BYTES:-20000000}" "$TOO_SLOW" 2>/dev/null
}
for try in 1 2 3 4; do
    echo "Try $try: sending $(du -h "$input" | cut -f1) at $(date -u +%T) UTC"
    began=$SECONDS
    set +e
    send "$input" "$try" | connect > "$work/answer" 2>&1
    results=("${PIPESTATUS[@]}")
    set -e
    if (( results[0] == TOO_SLOW )); then
        echo "Too slow after $((SECONDS - began)) seconds, trying a new connection"
        continue
    fi
    cat "$work/answer"
    echo "Finished after $((SECONDS - began)) seconds"
    (( results[1] == 0 )) || fail "$refused"
    exit 0
done
