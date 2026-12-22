# Release the public website

The website runs next to the bot on the production server. The server side (container,
HTTPS, private connection to the bot, one-time setup) belongs to the GamerHQ repository:
`docs/WEBSITE_SERVER.md`. This page covers only the release.

## A release (owner)

1. Open [Actions → Website release](https://github.com/Duy-Phan96/gamerhq-web/actions/workflows/website-release.yml).
2. **Run workflow** → branch `main` → choose `deploy` → **Run workflow**.
3. The last step ends with `WEB_ACTIVE version=…`.

`status` only looks. `rollback` starts the previous version. Starting the run is the
approval: no push, merge or schedule releases anything. An AI session never starts it.

A deploy needs green *Web checks* on the current `main`, builds that exact commit, tests
the image and sends it to the server. If the new version is not healthy there, the
previous one runs again. The first deploy does not make the site public; that is a
separate step on the server.

## One-time setup (owner)

1. Follow the setup in the GamerHQ repository until it prints `WEB_INSTALLED`.
2. Open [New repository secret](https://github.com/Duy-Phan96/gamerhq-web/settings/secrets/actions/new).
3. Name: `GAMERHQ_WEB_RELEASE_ACCESS`. Value: the printed block. **Add secret**.
   Never paste the block into a chat, issue or file.
4. Start **Website release** with `status`.

The key in the secret can only ask the server for these three operations. It has no shell
and cannot reach the bot, its data or its settings.
