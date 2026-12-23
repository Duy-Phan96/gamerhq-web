# Release the public website

The website runs next to the bot on the GamerHQ server, once for Staging and once for
Production. The server side (containers, HTTPS, private connection to the bot, one-time
setup) belongs to the GamerHQ repository: `docs/WEBSITE_SERVER.md`. This page covers only
the release.

## A release (owner)

1. Open [Actions → Website release](https://github.com/Duy-Phan96/gamerhq-web/actions/workflows/website-release.yml).
2. **Run workflow** → branch `main` → target `staging`, operation `deploy` → **Run workflow**.
   The last step ends with `WEB_ACTIVE target=staging`.
3. Test on Staging. In a terminal: `ssh -N -L 13100:127.0.0.1:13100 gamerhq` (only opens a
   connection, changes nothing), then <http://localhost:13100> in Chrome, Edge or Firefox.
4. Accepted? Run the workflow again with target `production`, operation `deploy`.
   The last step ends with `WEB_ACTIVE target=production`.

The server accepts only the version for Production that is running on Staging. If `main`
moved on in between, start again with step 2.

`status` only looks. `rollback` starts the previous version of that target. Starting the
run is the approval: no push, merge or schedule releases anything. An AI session never
starts it.

A deploy needs green *Web checks* on the current `main`, builds that exact commit, tests
the image and sends it to the server. If the new version is not healthy there, the
previous one runs again. The first Production deploy does not make the site public; that
is a separate step on the server.

If a run fails, nothing needs to be repeated in a hurry: the old version keeps running.

## One-time setup

1. The server setup in the GamerHQ repository prints `WEB_INSTALLED` and one block.
2. Owner: open [New repository secret](https://github.com/Duy-Phan96/gamerhq-web/settings/secrets/actions/new).
3. Name: `GAMERHQ_WEB_RELEASE_ACCESS`. Value: the printed block. **Add secret**.
   Never paste the block into a chat, issue or file.
4. Start **Website release** with target `staging`, operation `status`.

The key in the secret can only ask the server for these operations. It has no shell and
cannot reach a bot, its data or its settings.
