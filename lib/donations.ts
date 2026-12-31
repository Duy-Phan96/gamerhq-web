/** Where a donation goes. Without the setting there is no page, no button and no link to one. */
const HOSTS = new Map([
  ["ko-fi.com", /^\/[\w-]+$/],
  ["www.paypal.com", /^\/donate\/?$/],
]);

export function donationLink(value: string | undefined): string | null {
  const raw = value?.trim();
  if (!raw || !URL.canParse(raw)) return null;
  const url = new URL(raw);
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  return HOSTS.get(url.hostname)?.test(url.pathname) ? url.href : null;
}
