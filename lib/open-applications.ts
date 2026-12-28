/** Applications of people who are not (yet) members: their contact is a Discord sign-in, an email address or both. */
export const EMAIL_LIMIT = 254;

/** A plain check for typing mistakes. Nobody confirms the address, so the bot never sends mail to it by itself. */
export const isEmail = (value: string) => value.length <= EMAIL_LIMIT && /^[^\s@<>"',;:\\]+@[^\s@<>"',;:\\]+\.[^\s@<>"',;:\\.]{2,}$/.test(value);

const FIELDS = ["position", "motivation", "contribution"] as const;

/** The body for the bot, or why it is refused. `trap` is a field people do not see; only programs fill it in. */
export function openApplicationBody(raw: string, signedIn: boolean): { body: string } | { code: "invalid" | "contact_missing" } {
  let data: Record<string, unknown> | null;
  try {
    data = JSON.parse(raw);
  } catch {
    return { code: "invalid" };
  }
  const fields = FIELDS.map((name) => data?.[name]);
  if (!fields.every((value) => typeof value === "string" && value.trim()) || typeof data?.email !== "string" || data.trap !== "") return { code: "invalid" };
  const email = data.email.trim();
  if (email ? !isEmail(email) : !signedIn) return { code: "contact_missing" };
  const [position, motivation, contribution] = fields;
  return { body: JSON.stringify({ position, motivation, contribution, email: email || null }) };
}

const HOUR_MS = 3_600_000;
export const PER_VISITOR = 5;

/** One key per visitor. Caddy replaces whatever a browser sends in this header. IPv6 networks count as one, because each has countless addresses. */
export function visitorKey(forwardedFor: string | null): string {
  const address = forwardedFor?.split(",").at(-1)?.trim() ?? "";
  if (!address.includes(":") || address.includes(".")) return address;
  const [start, end] = address.split("::");
  const groups = start ? start.split(":") : [];
  const rest = end ? end.split(":") : [];
  return [...groups, ...Array(end === undefined ? 0 : Math.max(0, 8 - groups.length - rest.length)).fill("0"), ...rest].slice(0, 4).join(":");
}

/** Lets each visitor send a few applications an hour, so one script cannot use up the bot's limit for everyone. Only in memory. */
export function visitorLimit(now: () => number = Date.now) {
  let sent: { key: string; at: number }[] = [];
  return (key: string): boolean => {
    sent = sent.filter(({ at }) => at > now() - HOUR_MS);
    if (sent.filter((entry) => entry.key === key).length >= PER_VISITOR) return false;
    sent.push({ key, at: now() });
    return true;
  };
}
