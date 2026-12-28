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
