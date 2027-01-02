// Opens the website in a real browser as phone, tablet, laptop and desktop. It only reads.
//   npm run check:site                          this build with made-up data, member area included
//   npm run check:site -- https://gamerhq.app   the public pages of a running website
// Needs Chrome, or CHROME_PATH. SITE_CHECK_SHOTS=<folder> keeps a screenshot of every page.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";
import { startBot } from "./site-check-bot.mjs";

const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const PUBLIC = ["/", "/achievements", "/calendar", "/event-box", "/games", "/news", "/streamers", "/streamers/apply", "/team", "/vision", "/vote", "/week", "/support", "/legal-notice", "/privacy", "/delete-data", "/me"];
const MEMBER = ["/me", "/me/profile", "/me/notifications", "/me/games", "/me/games/1", "/me/events", "/me/members", "/me/members/2", "/me/requests", "/me/progress", "/me/legends", "/me/recap", "/me/invite", "/me/streamer", "/streamers/apply", "/team"];
const SCREENS = { phone: { width: 360, height: 740 }, tablet: { width: 768, height: 1024 }, laptop: { width: 1150, height: 720 }, desktop: { width: 1440, height: 900 } };
const MAX_KB = 600;
const MAX_SHIFT = 0.1;
const MAX_PAINT_MS = 2_500;

const problems = [];
const report = (where, text) => { problems.push(`${where}: ${text}`); };
const shots = process.env.SITE_CHECK_SHOTS;
if (shots) mkdirSync(shots, { recursive: true });

async function startSite(botUrl) {
  const port = process.env.SITE_CHECK_PORT ?? "3210";
  const origin = `http://localhost:${port}`;
  const secret = "site-check-session-secret-of-32-characters";
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", port], {
    stdio: "ignore",
    env: {
      PATH: process.env.PATH, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1",
      GAMERHQ_PUBLIC_API_URL: botUrl, GAMERHQ_PUBLIC_API_SECRET: "site-check", GAMERHQ_COVERS_URL: `${botUrl}/covers`,
      GAMERHQ_MEMBER_LOGIN_ENABLED: "true", GAMERHQ_MEMBER_EDIT_ENABLED: "true",
      DISCORD_CLIENT_ID: "1", DISCORD_CLIENT_SECRET: "site-check", SESSION_SECRET: secret,
      DISCORD_REDIRECT_URI: `${origin}/api/auth/discord/callback`,
      GAMERHQ_DONATION_URL: "https://ko-fi.com/example",
      GAMERHQ_LEGAL_NAME: "Example Person", GAMERHQ_LEGAL_STREET: "Example Street 1", GAMERHQ_LEGAL_CITY: "12345 Example",
      GAMERHQ_LEGAL_COUNTRY: "Germany", GAMERHQ_LEGAL_EMAIL: "example@example.com", GAMERHQ_LEGAL_HOSTING: "Example Hosting",
    },
  });
  for (let attempt = 0; ; attempt += 1) {
    if (server.exitCode !== null || attempt > 60) throw new Error("The website did not start. Run npm run build first.");
    if (await fetch(`${origin}/api/health`).then((answer) => answer.ok, () => false)) break;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  const { sealJson } = await import("../lib/auth/crypto.ts");
  const session = sealJson({
    user: { id: "1", username: "nova", globalName: "Nova", avatar: null },
    discord: { accessToken: "site-check", refreshToken: null, tokenType: "Bearer", scope: "identify", expiresAt: Date.now() + 3_600_000 },
  }, secret);
  return { origin, session, seal: (value) => sealJson(value, secret), stop: () => server.kill() };
}

const chooseLight = (context, origin) => context.addCookies([{ name: "gamerhq_theme", value: "light", url: origin }]);

async function checkPage(context, origin, path, name) {
  const where = `${name} ${path}`;
  const page = await context.newPage();
  let bytes = 0;
  page.on("pageerror", (error) => report(where, `script error: ${error.message}`));
  page.on("console", (message) => { if (message.type() === "error") report(where, `browser error: ${message.text()}`); });
  page.on("response", (response) => { bytes += Number(response.headers()["content-length"] ?? 0); });
  await page.addInitScript(() => {
    window.siteCheck = { shift: 0, moved: [], paint: 0 };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.hadRecentInput) continue;
        window.siteCheck.shift += entry.value;
        for (const { node, previousRect: from, currentRect: to } of entry.sources) {
          window.siteCheck.moved.push(`${node?.className || node?.nodeName} ${Math.round(from.x)},${Math.round(from.y)} to ${Math.round(to.x)},${Math.round(to.y)}`);
        }
      }
    })
      .observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => { window.siteCheck.paint = list.getEntries().at(-1).startTime; })
      .observe({ type: "largest-contentful-paint", buffered: true });
  });
  const answer = await page.goto(origin + path, { waitUntil: "networkidle" });
  if (answer.status() !== 200) report(where, `answered ${answer.status()}`);
  await page.addScriptTag({ path: axePath });
  const found = await page.evaluate(async () => {
    const root = document.documentElement;
    return {
      wider: root.scrollWidth - root.clientWidth,
      cut: [...document.querySelectorAll("main *, header *, footer *")].filter((element) =>
        [...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim())
        && element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1 && element.tagName !== "SELECT")
        .map((element) => `"${element.textContent.trim().slice(0, 40)}"`),
      outside: [...document.querySelectorAll("header img, header a, header button")].filter((element) => {
        const box = element.getBoundingClientRect();
        return box.width > 0 && (box.right > root.clientWidth - 10 || (element.tagName === "IMG" && box.width < box.height));
      }).length,
      headings: document.querySelectorAll("h1").length,
      title: document.title,
      links: [...document.querySelectorAll("a[href^='/']")].map((link) => link.getAttribute("href").split("#")[0]),
      barriers: (await window.axe.run()).violations.map((item) => `${item.id} (${item.nodes.length}x, first: ${item.nodes[0].target})`),
      ...window.siteCheck,
    };
  });
  if (found.wider > 0) report(where, `is ${found.wider}px wider than the screen`);
  for (const text of found.cut) report(where, `text does not fit: ${text}`);
  if (found.outside) report(where, "the header does not fit");
  if (found.headings !== 1) report(where, `has ${found.headings} main headings`);
  if (!found.title.includes("GamerHQ")) report(where, "has no proper title");
  if (found.shift > MAX_SHIFT) report(where, `moves while loading (${found.shift.toFixed(2)}): ${found.moved.slice(0, 5).join("; ")}`);
  if (found.paint > MAX_PAINT_MS) report(where, `shows its main content after ${Math.round(found.paint)} ms`);
  if (bytes > MAX_KB * 1024) report(where, `loads ${Math.round(bytes / 1024)} KB`);
  for (const barrier of found.barriers) report(where, `accessibility: ${barrier}`);
  if (shots) await page.screenshot({ path: `${shots}/${name}${path.replaceAll("/", "_")}.png`, fullPage: true });
  await page.close();
  return found.links;
}

async function checkMenu(context, origin) {
  const page = await context.newPage();
  await page.goto(origin);
  const menu = page.locator("#site-menu");
  if (await menu.isVisible()) report("phone menu", "is open before anyone pressed the button");
  await page.getByRole("button", { name: "Menu" }).click();
  for (const link of await menu.getByRole("link").all()) {
    const box = await link.boundingBox();
    if (!box || box.x < 0 || box.x + box.width > SCREENS.phone.width || box.height < 44) report("phone menu", `${await link.innerText()} is not easy to tap`);
  }
  if (shots) await page.screenshot({ path: `${shots}/phone_menu.png` });
  await page.keyboard.press("Escape");
  if (await menu.isVisible()) report("phone menu", "does not close with Escape");
  await page.getByRole("button", { name: "Menu" }).click();
  await menu.getByRole("link", { name: "Games" }).click();
  await page.waitForURL("**/games");
  if (await menu.isVisible()) report("phone menu", "stays open after choosing a page");
  await page.close();
}

/** Dark on every device until the visitor chooses light, which holds on every page and after a reload. */
async function checkNightMode(browser, origin) {
  for (const device of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: SCREENS.phone, colorScheme: device });
    const page = await context.newPage();
    const shown = () => page.evaluate(() => {
      const [red] = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
      return Number(red) < 128 ? "dark" : "light";
    });
    await page.goto(origin);
    if (await shown() !== "dark") report("night mode", `is not dark at first on a ${device} device`);
    const button = page.getByRole("button", { name: "Night mode" });
    await button.click();
    if (await shown() !== "light") report("night mode", "does not change to light");
    if (await button.getAttribute("aria-pressed") !== "false") report("night mode", "does not tell screen readers its state");
    await page.goto(`${origin}/games`);
    if (await shown() !== "light") report("night mode", "forgets the choice on the next page");
    if (await page.locator('meta[name="theme-color"]').getAttribute("content") !== "#f9f9fe") report("night mode", "leaves the bars of the browser dark");
    await button.click();
    if (await shown() !== "dark") report("night mode", "does not change back to dark");
    await context.close();
  }
}

/** The bottom bar of the member area: "More" opens the other pages. */
async function checkMemberBar(context, origin) {
  const page = await context.newPage();
  await page.goto(`${origin}/me`);
  const sheet = page.locator("#member-more");
  const more = page.getByRole("button", { name: "More" });
  if (await sheet.isVisible()) report("member bar", "shows more pages before anyone pressed the button");
  await more.click();
  if (shots) await page.screenshot({ path: `${shots}/phone-member_more.png` });
  for (const link of await sheet.getByRole("link").all()) {
    const box = await link.boundingBox();
    if (!box || box.x < 0 || box.x + box.width > SCREENS.phone.width || box.height < 44) report("member bar", `${await link.innerText()} is not easy to tap`);
  }
  await page.keyboard.press("Escape");
  if (await sheet.isVisible()) report("member bar", "does not close with Escape");
  await more.click();
  await sheet.getByRole("link", { name: "Profile" }).click();
  await page.waitForURL("**/me/profile");
  if (await sheet.isVisible()) report("member bar", "stays open after choosing a page");
  await page.getByText("Show me on the public leaderboard").click();
  const bar = await page.locator(".savebar").boundingBox();
  if (shots) await page.screenshot({ path: `${shots}/phone-member_unsaved.png` });
  if (!bar || bar.height > 72) report("profile", `the bar with unsaved changes takes ${Math.round(bar?.height ?? 0)}px of a phone`);
  await page.close();
}

/** Applies as a streamer and for the team against the made-up bot, which then shows the open application. */
async function checkApplication(context, origin) {
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/streamers/apply`);
    await page.getByLabel("Link to your channel").fill("twitch.tv/example");
    await page.getByLabel("What do you play").fill("Rust, Fridays");
    await page.getByLabel("Why would you like").fill("To play with others");
    await page.getByRole("button", { name: "Send application" }).click();
    await page.getByText("Your application is with the team.").waitFor();
    if (await page.getByRole("button", { name: "Send application" }).count()) report("streamer application", "can be sent twice");
    await page.goto(`${origin}/team`);
    await page.locator(".picks label", { hasText: "Event manager" }).click();
    await page.getByLabel("Why would you like").fill("To bring players together");
    await page.getByLabel("What kind of events").fill("Co-op evenings");
    await page.getByRole("button", { name: "Send application" }).click();
    await page.getByText("Your Event Manager Application is with the team.").waitFor();
    if (await page.getByLabel("Event manager").count()) report("team application", "can be sent twice");
    if (!await page.getByLabel("Moderator").count()) report("team application", "other positions are gone");
  } catch (error) {
    report("streamer application", error.message.split("\n")[0]);
  }
  await page.close();
}

/** Applies without a sign-in: only with an email address, for a streamer and for the team. */
async function checkGuestApplication(browser, origin) {
  const context = await browser.newContext({ viewport: SCREENS.phone });
  context.setDefaultTimeout(10_000);
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/streamers/apply`);
    await page.getByLabel("Link to your channel").fill("twitch.tv/example");
    await page.getByLabel("What do you play").fill("Rust, Fridays");
    await page.getByLabel("Why would you like").fill("To play with others");
    const send = page.getByRole("button", { name: "Send application" });
    await send.click();
    if (await page.getByText("Sent.").count()) report("guest application", "is sent without a contact");
    const refused = await page.evaluate(async () => (await fetch("/api/applications", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ position: "STREAMER_APPLICATION", motivation: "a", contribution: "b", email: "", trap: "" }),
    })).json());
    if (refused.code !== "contact_missing") report("guest application", "the server takes it without a contact");
    await page.getByLabel("Your email address").fill("someone@example.com");
    if (shots) await page.screenshot({ path: `${shots}/phone-guest-application.png`, fullPage: true });
    await send.click();
    await page.getByText("Sent. The team answers by email.").waitFor();
    await page.goto(`${origin}/team`);
    await page.locator(".picks label", { hasText: "Caster" }).click();
    await page.getByLabel("Why would you like").fill("To bring players together");
    await page.getByLabel("Which games").fill("Rocket League");
    await page.getByLabel("Your email address").fill("someone@example.com");
    await send.click();
    await page.getByText("Sent. The team answers by email.").waitFor();
  } catch (error) {
    report("guest application", error.message.split("\n")[0]);
  }
  await context.close();
}

async function checkStreamerCard(context, origin) {
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/me/profile`);
    await page.getByRole("link", { name: "Edit your streamer card" }).click();
    await page.getByLabel("Link to your channel").fill("https://twitch.tv/example");
    await page.getByLabel("What do you play?").fill("Rust, Valheim");
    await page.getByLabel("When are you usually live?").fill("Friday, 8 PM Berlin time");
    await page.getByLabel("About you").fill("Relaxed co-op evenings.");
    await page.getByLabel("Second language").selectOption("de");
    await page.getByRole("button", { name: "Create card" }).click();
    await page.getByText("Saved. Your card in Discord is up to date.").waitFor();
    await page.getByRole("button", { name: "Show my card on the website" }).click();
    await page.getByRole("button", { name: "Hide my card on the website" }).waitFor();
  } catch (error) {
    report("Streamer card", error.message.split("\n")[0]);
  }
  await page.close();
}

/** Events can be filtered, on the public calendar and in the member area. */
async function checkEventFilter(context, origin, path) {
  const page = await context.newPage();
  try {
    await page.goto(origin + path);
    const rows = page.locator(".days ul > li");
    const all = await rows.count();
    await page.getByLabel("Language", { exact: true }).selectOption("vi");
    const some = await rows.count();
    if (some === 0 || some >= all || some !== await rows.filter({ hasText: "Vietnamese" }).count()) report(path, `shows ${some} of ${all} events for one language`);
    if (shots) await page.screenshot({ path: `${shots}/filter${path.replaceAll("/", "_")}.png`, fullPage: true });
    await page.getByLabel("Kind", { exact: true }).selectOption("official");
    await page.getByText("No event matches your choice.").waitFor();
    if (await page.getByLabel("Host", { exact: true }).count() !== (path === "/calendar" ? 0 : 1)) report(path, "names of hosts belong to signed-in members only");
    if (await rows.count()) report(path, "shows events that do not match the filter");
    await page.getByRole("button", { name: "Show all events" }).click();
    if (await rows.count() !== all) report(path, "does not show all events again");
    await page.locator(".event-filter .picks label", { hasText: "Free places" }).click();
    if (await rows.count() !== all - 1) report(path, "does not hide the full event");
  } catch (error) {
    report(`${path} filter`, error.message.split("\n")[0]);
  }
  await page.close();
}

/** The XP history has more than one page. */
async function checkHistory(context, origin) {
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/me/progress`);
    await page.getByRole("link", { name: "Older" }).click();
    await page.locator("#recent-xp li", { hasText: "Chat" }).waitFor();
    await page.getByRole("link", { name: "Newer" }).click();
    await page.locator("#recent-xp li", { hasText: "Voice" }).first().waitFor();
  } catch (error) {
    report("XP history", error.message.split("\n")[0]);
  }
  await page.close();
}

/** Every game of the bot has a page. Those with a text of their own are in the sitemap, the others stay out of search engines. */
async function checkGamePages(browser, origin, links) {
  const sitemap = await (await fetch(new URL("/sitemap.xml", origin))).text();
  const listed = [...sitemap.matchAll(/gamerhq\.app(\/games\/[^<]+)</g)].map(([, path]) => path);
  if (listed.length < 100) report("game pages", `the sitemap names only ${listed.length}`);
  const paths = ["/games/7-days-to-die", "/games/s-t-a-l-k-e-r-2-heart-of-chornobyl", "/games/league-of-legends", "/games/abiotic-factor", "/games/kind/co-op", "/games/kind/horror"];
  await Promise.all([...listed, "/games", "/"].map(async (path) => {
    const page = await fetch(origin + path);
    if (!page.ok) report(path, `answers ${page.status}`);
    if (/\b90\d\d\b/.test((await page.text()).replace(/<script[\s\S]*?<\/script>/g, ""))) report(path, "shows how many members play a game");
  }));
  if (!(await (await fetch(`${origin}/games/abiotic-factor`)).text()).includes('content="noindex"')) report("game pages", "a page without a text of its own is open to search engines");
  if ((await fetch(new URL("/games/no-such-game", origin))).status !== 404) report("game pages", "an unknown game is not a 404");
  if ((await fetch(new URL("/games/kind/no-such-kind", origin))).status !== 404) report("game pages", "an unknown kind is not a 404");
  for (const path of ["/games/no-such-game", "/no-such-page"]) {
    const page = await browser.newPage();
    await page.goto(origin + path);
    const headers = await page.locator("header.top").count();
    if (headers !== 1) report(path, `the page for an unknown address has ${headers} headers`);
    await page.close();
  }
  if (listed.filter((path) => path.startsWith("/games/kind/")).length < 9) report("sitemap.xml", "lacks pages per kind of game");
  await Promise.all(["phone", "desktop"].map(async (name) => {
    const context = await browser.newContext({ viewport: SCREENS[name] });
    if (name !== "phone") await chooseLight(context, origin);
    for (const path of paths) links.push(...await checkPage(context, origin, path, name));
    const page = await context.newPage();
    const found = async (what, wanted) => {
      const names = await page.locator(".shelf-games h2").allTextContents();
      if (!wanted(names)) report(`game list ${name}`, `${what} shows ${names.length} games`);
    };
    await page.goto(`${origin}/games?q=Valheim`);
    await found("a link to one game", (names) => names.join() === "Valheim");
    await page.getByLabel("Search games").fill("");
    await found("an empty search", (names) => names.length > 100);
    await page.getByLabel("Kind of game").selectOption("Survival");
    await page.getByText("Co-op", { exact: true }).click();
    await found("co-op survival", (names) => names.includes("Valheim") && !names.includes("Overwatch 2") && names.length < 40);
    await context.close();
  }));
}

/** Every event of the calendar has a page and a picture for shared links; an old link still leads somewhere. */
async function checkEventPages(browser, origin, links) {
  const context = await browser.newContext({ viewport: SCREENS.phone });
  const page = await context.newPage();
  await page.goto(`${origin}/calendar`);
  const paths = await page.locator(".days h3 a").evaluateAll((found) => found.map((link) => link.getAttribute("href")));
  if (paths.length !== 6 || new Set(paths).size !== 6) report("event pages", `the calendar links ${new Set(paths).size} instead of 6`);
  for (const path of paths.slice(0, 2)) {
    links.push(...await checkPage(context, origin, path, "phone"));
    await page.goto(origin + path);
    if (!(await page.locator('meta[name="robots"]').getAttribute("content"))?.includes("noindex")) report("event pages", "are open for search engines");
    const picture = new URL(await page.locator('meta[property="og:image"]').getAttribute("content"));
    const answer = await fetch(origin + picture.pathname + picture.search);
    const bytes = Buffer.from(await answer.arrayBuffer());
    if (answer.headers.get("content-type") !== "image/png" || bytes.length < 10_000) report("event pages", `the picture for shared links answers ${answer.status}`);
    if (shots) writeFileSync(`${shots}/share${path.replaceAll("/", "_")}.png`, bytes);
  }
  const file = await fetch(`${origin}${paths[0]}/event.ics`);
  if (!file.headers.get("content-type")?.startsWith("text/calendar") || !(await file.text()).includes("RRULE:FREQ=WEEKLY;BYDAY=MO")) report("event pages", `the calendar file answers ${file.status}`);
  const old = paths[0].replace(/\d{4}-\d{2}-\d{2}$/, "2020-01-06");
  links.push(...await checkPage(context, origin, old, "phone"));
  await page.goto(origin + old);
  if (!await page.getByText("This event is over").isVisible()) report("event pages", "an old link does not say that the event is over");
  if ((await fetch(`${origin}/calendar/no-such-event`)).status !== 404) report("event pages", "an address without a date is not a 404");
  await context.close();
  const wide = await browser.newContext({ viewport: SCREENS.desktop });
  await chooseLight(wide, origin);
  await checkPage(wide, origin, paths[1], "desktop");
  await wide.close();
}

/** Announcements and games have a page to share. A deleted announcement leads to all news, old links to the list still work. */
async function checkSharedPages(browser, origin, links) {
  const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
  const news = [...sitemap.matchAll(/gamerhq\.app(\/news\/[^<]+)</g)].map(([, path]) => path);
  if (news.length !== 4) report("news pages", `the sitemap names ${news.length} instead of 4`);
  await Promise.all(["phone", "desktop"].map(async (name) => {
    const context = await browser.newContext({ viewport: SCREENS[name] });
    if (name !== "phone") await chooseLight(context, origin);
    links.push(...await checkPage(context, origin, news[name === "phone" ? 1 : 0], name));
    await context.close();
  }));
  await Promise.all([news[1], /gamerhq\.app(\/games\/[^<]+)</.exec(sitemap)[1]].map(async (path) => {
    const page = await (await fetch(origin + path)).text();
    if (!page.includes(">Share</button>")) report(path, "has no Share button");
    const picture = new URL(/property="og:image" content="([^"]+)"/.exec(page)[1].replaceAll("&amp;", "&"));
    const answer = await fetch(origin + picture.pathname + picture.search);
    const bytes = Buffer.from(await answer.arrayBuffer());
    if (!picture.pathname.startsWith(path) || answer.headers.get("content-type") !== "image/png" || bytes.length < 10_000) report(path, `the picture for shared links answers ${answer.status}`);
    if (shots) writeFileSync(`${shots}/share${path.replaceAll("/", "_")}.png`, bytes);
  }));
  // Late on a Sunday the made-up bot has no event left in the week.
  const week = await (await fetch(`${origin}/week`)).text();
  const poster = await fetch(`${origin}/week/picture`);
  const drawn = Buffer.from(await poster.arrayBuffer());
  if (week.includes("No more public events this week") ? poster.status !== 404 : poster.headers.get("content-type") !== "image/png" || drawn.length < 10_000) report("/week", `the picture of the week answers ${poster.status}`);
  if (shots && poster.ok) writeFileSync(`${shots}/week.png`, drawn);
  const gone = await fetch(`${origin}/news/no-such-news`);
  if (gone.status !== 404 || !(await gone.text()).includes("This news is no longer here")) report("news pages", "a deleted announcement is not explained");
  if (!(await (await fetch(`${origin}/news`)).text()).includes(`id="${news[0].slice(6)}"`)) report("news pages", "old links to the list do not work");
}

/** The picture of an unlocked achievement can be saved. Locked and hidden ones offer nothing. */
async function checkAchievementShare(context, origin) {
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/me/progress`);
    const entry = page.locator(".gallery li", { has: page.locator("h4", { hasText: /^Voice Legend$/ }) });
    await entry.getByRole("button", { name: "Share Voice Legend" }).click();
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Save picture" }).click()]);
    if (download.suggestedFilename() !== "gamerhq-voice-legend.png") report("achievement picture", `is saved as ${download.suggestedFilename()}`);
    if (shots) await download.saveAs(`${shots}/achievement.png`);
    await page.getByRole("button", { name: "Close" }).click();
    if (await page.locator(".gallery li:has(.secret) .share-achievement, .gallery li:not(.unlocked) .share-achievement").count()) report("achievement picture", "is offered for a hidden or locked achievement");
  } catch (error) {
    report("achievement picture", error.message.split("\n")[0]);
  }
  await page.close();
}

/** The look back at a month becomes a picture after a press on the button. */
async function checkRecap(context, origin) {
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/me/recap?month=${new Date().toISOString().slice(0, 7)}`);
    await page.getByRole("button", { name: "Share as picture" }).click();
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Save picture" }).click()]);
    if (!/^gamerhq-\d{4}-\d{2}\.png$/.test(download.suggestedFilename())) report("month picture", `is saved as ${download.suggestedFilename()}`);
    if (shots) {
      await download.saveAs(`${shots}/recap.png`);
      await page.keyboard.press("Escape");
      await page.screenshot({ path: `${shots}/recap-page.png`, fullPage: true });
    }
  } catch (error) {
    report("month picture", error.message.split("\n")[0]);
  }
  await page.close();
}

/** A streamer card on the website has a page and a picture; a channel without a card has none. */
async function checkStreamerPages(browser, origin, links) {
  await Promise.all(["phone", "desktop"].map(async (name) => {
    const context = await browser.newContext({ viewport: SCREENS[name] });
    if (name !== "phone") await chooseLight(context, origin);
    for (const path of ["/streamers/example0", "/streamers/example1"]) links.push(...await checkPage(context, origin, path, name));
    await context.close();
  }));
  const page = await (await fetch(`${origin}/streamers/example0`)).text();
  if (!page.includes("Play with") || !page.includes("Next streams") || !page.includes("https://www.instagram.com/example") || !page.includes("noindex")) report("streamer pages", "miss the next event, stream or channel or are open for search engines");
  const picture = new URL(/property="og:image" content="([^"]+)"/.exec(page)[1].replaceAll("&amp;", "&"));
  const answer = await fetch(origin + picture.pathname + picture.search);
  if (answer.headers.get("content-type") !== "image/png") report("streamer pages", `the picture for shared links answers ${answer.status}`);
  if (shots) writeFileSync(`${shots}/share_streamer.png`, Buffer.from(await answer.arrayBuffer()));
  if ((await fetch(`${origin}/streamers/nobody`)).status !== 404) report("streamer pages", "a channel without a card is not a 404");
}

/** A click on an achievement ends at its marked entry in a list. */
async function checkAchievementLinks(context, origin) {
  await Promise.all([
    ["/", ".trophies a", "Voice Legend", "/achievements"],
    ["/me", ".shelf a", "Achievement with a longer name 1", "/me/progress"],
    ["/me/members/2", ".earned a", "Voice Rookie", "/me/progress"],
    ["/me/members/2", ".earned a", "Paper Crown", "/achievements"],
  ].map(async ([from, links, name, to]) => {
    const page = await context.newPage();
    try {
      await page.goto(origin + from);
      await page.locator(links).filter({ hasText: new RegExp(`^${name}$`) }).click();
      await page.waitForURL((url) => url.pathname === to);
      const entry = page.locator(".here", { hasText: name });
      await entry.waitFor();
      await page.waitForFunction(() => {
        const { top, bottom } = document.querySelector(".here").getBoundingClientRect();
        return top >= 0 && bottom <= innerHeight;
      }, null, { timeout: 5000 });
    } catch (error) {
      report("achievement links", `${from}, ${name}: ${error.message.split("\n")[0]}`);
    }
    await page.close();
  }));
}

/** Choosing a game happens on the games page and shows up on the profile. */
async function checkGames(context, origin) {
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/me/games`);
    const saved = page.waitForRequest((request) => request.method() === "PUT" && request.url().endsWith("/api/me/games"));
    await page.locator(".library label", { hasText: "Add" }).first().click();
    await page.getByRole("button", { name: "Save changes" }).click();
    const body = (await saved).postDataJSON();
    if (body.add.length !== 1 || body.remove.length) report("games", `a new game sends ${JSON.stringify(body)}`);
    await page.getByText("Saved. Your Discord profile is up to date.").waitFor();
    await page.getByRole("link", { name: "Profile" }).click();
    await page.getByText("You picked 5 games.").waitFor();
  } catch (error) {
    report("games", error.message.split("\n")[0]);
  }
  await page.close();
}

/** A switch is saved at once, and is still on after a reload. */
async function checkNotifications(context, origin) {
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/me/notifications`);
    for (const [name, section, expected] of [
      ["Gaming deals", "messages", { key: "gaming-deals", on: true }], ["Event reminders", "reminders", { on: false }],
    ]) {
      const saved = page.waitForRequest((request) => request.method() === "PUT" && request.url().endsWith(`/api/me/${section}`));
      await page.getByText(name, { exact: true }).click();
      const body = JSON.stringify((await saved).postDataJSON());
      if (body !== JSON.stringify(expected)) report("notifications", `${name} sends ${body}`);
      await page.getByRole("status").filter({ hasText: name }).waitFor();
    }
    await page.reload();
    if (!await page.getByRole("switch", { name: "Gaming deals" }).isChecked()) report("notifications", "a switch is off again after a reload");
    if (await page.getByRole("switch", { name: "Event reminders" }).isChecked()) report("notifications", "the reminders are on again after a reload");
  } catch (error) {
    report("notifications", error.message.split("\n")[0]);
  }
  await page.close();
}

/** The link is created on a press and is still there after a reload, with the numbers. */
async function checkInvite(context, origin) {
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/me`);
    await page.getByRole("link", { name: "Invite friends with your own link" }).click();
    await page.getByRole("button", { name: "Create my link" }).click();
    await page.getByRole("button", { name: "Share link" }).waitFor();
    await page.reload();
    if (!(await page.getByLabel("Your link").inputValue()).startsWith("https://discord.gg/")) report("invite", "the link is gone after a reload");
    await page.getByText("Stayed for 7 days", { exact: true }).waitFor();
  } catch (error) {
    report("invite", error.message.split("\n")[0]);
  }
  await page.close();
}

/** Chosen games go to Discord with the permission to join, and the page afterwards says what happened. */
async function checkJoin(browser, origin, seal) {
  const context = await browser.newContext({ viewport: SCREENS.phone });
  context.setDefaultTimeout(10_000);
  const wide = await browser.newContext({ viewport: SCREENS.desktop });
  await chooseLight(wide, origin);
  await Promise.all([checkPage(context, origin, "/join/games", "phone"), checkPage(wide, origin, "/join/games", "desktop")]);
  await wide.close();
  const page = await context.newPage();
  const back = async (answer) => {
    await context.addCookies([{ name: "gamerhq_join", value: seal(answer), url: `${origin}/join/games` }]);
    await page.goto(`${origin}/join/games?done`);
  };
  try {
    await page.goto(`${origin}/join/games?pick=overwatch-2`);
    if (!await page.getByLabel("Overwatch 2", { exact: true }).isChecked()) report("join", "the game of the link is not chosen");
    await page.getByLabel("Search games").fill("valheim");
    await page.locator(".picks label", { hasText: "Valheim" }).click();
    await page.getByLabel("Search games").fill("");
    if (shots) await page.screenshot({ path: `${shots}/join-chosen.png`, fullPage: true });
    const start = await fetch(origin + await page.getByRole("link", { name: "Join on Discord" }).getAttribute("href"), { redirect: "manual" });
    const discord = new URL(start.headers.get("location"));
    if (discord.origin !== "https://discord.com" || discord.searchParams.get("scope") !== "identify guilds.join") report("join", `leads to ${discord}`);
    if ((await fetch(`${origin}/api/auth/discord/join?game=x`)).status !== 404) report("join", "takes an unknown kind of game");
    await back({ games: ["1"], joined: { existing: false, games: "saved", url: "https://discord.com/channels/1/2" } });
    await page.getByRole("heading", { name: "Welcome to GamerHQ" }).waitFor();
    if (shots) await page.screenshot({ path: `${shots}/join-done.png` });
    await back({ games: ["1"], problem: "discord_denied" });
    await page.getByText("You stopped on Discord").waitFor();
    if (await page.locator(".picks :checked").count() !== 1) report("join", "the choice is gone after a problem");
  } catch (error) {
    report("join", error.message.split("\n")[0]);
  }
  await context.close();
}

/** A search for a game from Steam starts after picking it, links to Steam and can be stopped. */
async function checkSteamSearch(context, origin) {
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/me/members`);
    const stop = page.getByRole("button", { name: "Stop looking" });
    await page.locator(".looking").waitFor();
    if (await stop.isVisible()) await stop.click();
    await page.getByLabel("Game", { exact: true }).selectOption("steam");
    const start = page.getByRole("button", { name: "Look for players" });
    if (await start.isEnabled()) report("steam search", "it can start without a game");
    await page.getByLabel("Name of the game on Steam").fill("midnight");
    await page.getByText("Shift at Midnight", { exact: true }).click();
    await page.getByText("#gaming-chat").waitFor();
    await page.getByText("Not the right one?").waitFor();
    if (shots) await page.screenshot({ path: `${shots}/steam-search.png`, fullPage: true });
    await start.click();
    await stop.waitFor();
    if (await page.locator(".looking a").getAttribute("href") !== "https://store.steampowered.com/app/100") report("steam search", "no link to Steam");
    await stop.click();
    await start.waitFor();
  } catch (error) {
    report("steam search", error.message.split("\n")[0]);
  }
  await page.close();
}

/** Choosing a rank shows its steps, and a member sees the own place first. */
async function checkRanks(context, origin) {
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/`);
    await page.getByRole("radio", { name: /Platinum/ }).click();
    await page.locator(".rank-details", { hasText: "Platinum II" }).waitFor();
    await page.keyboard.press("ArrowRight");
    await page.locator(".rank-details", { hasText: "Diamond II" }).waitFor();
    await page.goto(`${origin}/me/progress`);
    await page.locator(".rank-details [aria-current]", { hasText: "Gold III" }).waitFor();
    await page.getByRole("radio", { name: /Platinum/ }).click();
    await page.getByText("3,205 XP to go.").waitFor();
  } catch (error) {
    report("ranks", error.message.split("\n")[0]);
  }
  await page.close();
}

async function checkFiles(origin, links) {
  const get = (path) => fetch(new URL(path, origin), { redirect: "manual" });
  for (const path of new Set(links)) {
    if (path.startsWith("/api/")) continue;
    const { status } = await get(path);
    if (status >= 400) report("links", `${path} answers ${status}`);
  }
  const sitemap = await (await get("/sitemap.xml")).text();
  for (const path of PUBLIC.slice(0, PUBLIC.indexOf("/support"))) if (!sitemap.includes(`<loc>https://gamerhq.app${path}</loc>`)) report("sitemap.xml", `${path} is missing`);
  if (!(await (await get("/robots.txt")).text()).includes("Sitemap:")) report("robots.txt", "does not name the sitemap");
  const home = await (await get("/")).text();
  const preview = home.match(/property="og:image" content="([^"]+)"/)?.[1];
  if (!preview || !(await get(new URL(preview).pathname)).ok) report("link preview", "the picture is missing");
  if (!home.includes('"@type":"WebSite"')) report("search engines", "the home page does not name the website");
  const shared = await (await fetch(new URL("/join", origin), { redirect: "manual", headers: { "User-Agent": "WhatsApp/2.23" } })).text();
  if (!shared.includes('property="og:image"')) report("link preview", "/join has no preview of its own");
  for (const path of ["/favicon.ico", "/icon.png", "/join"]) if ((await get(path)).status >= 400) report("files", `${path} is missing`);
}

const target = process.argv[2];
const bot = target ? null : await startBot();
const site = target ? { origin: new URL(target).origin } : await startSite(bot.url);
const proxy = target?.startsWith("https:") && process.env.HTTPS_PROXY;
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
  ...(proxy ? { proxy: { server: proxy } } : {}),
});
try {
  const links = [];
  await Promise.all(Object.entries(SCREENS).map(async ([name, viewport]) => {
    const touch = name === "phone" || name === "tablet";
    const context = await browser.newContext({ viewport, isMobile: touch, hasTouch: touch });
    if ((process.env.SITE_CHECK_SCHEME ?? (name === "phone" || name === "laptop" ? "dark" : "light")) === "light") await chooseLight(context, site.origin);
    // A live site answers 404 for /support while no donation address is set.
    for (const path of target ? PUBLIC.filter((path) => path !== "/support") : PUBLIC) links.push(...await checkPage(context, site.origin, path, name));
    if (name === "phone") await checkMenu(context, site.origin);
    if (site.session) {
      await context.addCookies([{ name: "gamerhq_session", value: site.session, url: site.origin }]);
      for (const path of MEMBER) await checkPage(context, site.origin, path, `${name}-member`);
      if (name === "phone") await checkMemberBar(context, site.origin);
    }
    await context.close();
  }));
  if (site.session) await checkGuestApplication(browser, site.origin);
  if (site.session) await checkJoin(browser, site.origin, site.seal);
  if (site.session) await checkGamePages(browser, site.origin, links);
  if (site.session) await Promise.all([checkEventPages(browser, site.origin, links), checkStreamerPages(browser, site.origin, links), checkSharedPages(browser, site.origin, links)]);
  if (site.session) {
    const context = await browser.newContext();
    context.setDefaultTimeout(10_000);
    await context.addCookies([{ name: "gamerhq_session", value: site.session, url: site.origin }]);
    await checkApplication(context, site.origin);
    for (const path of ["/calendar", "/me/events"]) await checkEventFilter(context, site.origin, path);
    await checkHistory(context, site.origin);
    await checkRanks(context, site.origin);
    await checkStreamerCard(context, site.origin);
    await checkGames(context, site.origin);
    await checkNotifications(context, site.origin);
    await checkInvite(context, site.origin);
    await checkSteamSearch(context, site.origin);
    await checkAchievementLinks(context, site.origin);
    await checkAchievementShare(context, site.origin);
    await checkRecap(context, site.origin);
    await context.close();
  }
  if (!target) await checkNightMode(browser, site.origin);
  await checkFiles(site.origin, links);
} finally {
  await browser.close();
  site.stop?.();
  bot?.close();
}
for (const problem of problems) console.error(`- ${problem}`);
console.log(problems.length ? `Site check: ${problems.length} problem(s)` : "Site check: PASS");
process.exitCode = problems.length ? 1 : 0;
