const PROBLEMS: Record<string, string> = {
  sign_in_required: "Your sign-in has ended. Copy your text, reload the page and sign in again.",
  not_a_member: "You are no longer in our Discord. Join again first.",
  rules_first: "Accept the server rules in Discord first, then send again.",
  timed_out: "You are timed out on the server. Try again when the timeout ends.",
  too_many: "That was quick. Wait a minute, then send again.",
  wait: "You can send one event idea per day and three per week. Try again later.",
  event_limit: "You already have as many events as your rank allows. Send the next one when one of them is over.",
  too_long: "One of your texts is too long.",
  invalid: "Please fill in every field.",
  game_exists: "Good news: we already have this game. Pick it in your profile.",
  closed: "This position is not open anymore. Reload the page to see the current ones.",
  contact_missing: "Please check your email address. We need it to answer you.",
  not_ready: "The team has to finish the setup first. Please tell us in Discord.",
};
const TOO_MANY_APPLICATIONS = "We cannot take this application right now. If you already applied, we have it. Otherwise try again tomorrow, or join our Discord and apply there.";
export type SendResult = { sent: boolean; text: string; url?: string | null };

/** Sends an application of somebody who is not in our Discord. */
export async function sendOpenApplication(fields: Record<string, string>, contact: { email: string; trap: string }, unconfirmed: string): Promise<SendResult> {
  try {
    const response = await fetch("/api/applications", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...fields, ...contact }),
    });
    const answer = await response.json();
    if (!response.ok) return { sent: false, text: (answer.code === "too_many" ? TOO_MANY_APPLICATIONS : PROBLEMS[answer.code]) ?? unconfirmed };
    return { sent: true, text: contact.email.trim() ? "Sent. The team answers by email." : "Sent. The team contacts you on Discord." };
  } catch {
    return { sent: false, text: unconfirmed };
  }
}

const JOIN_PROBLEMS: Record<string, string> = {
  invalid_link: "This link does not work here. Use the link to your channel on Twitch, YouTube, Kick or TikTok.",
  invalid: "Please enter the link to your channel.",
  closed: "We are not taking new streamers right now. Please look in again later.",
  removed: "The team has taken the Streamer role away from you, so you cannot join again here. Questions? Open “Get help” in your requests.",
};

/** Joins as a streamer: the bot gives the role at once. */
export async function joinAsStreamer(link: string): Promise<SendResult> {
  const unconfirmed = "We could not confirm that it worked. Reload the page to see whether you are in.";
  try {
    const response = await fetch("/api/me/requests", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "streamer", fields: { link } }),
    });
    const answer = await response.json();
    if (!response.ok) return { sent: false, text: JOIN_PROBLEMS[answer.code] ?? PROBLEMS[answer.code] ?? unconfirmed };
    if (answer.pending) return { sent: false, text: unconfirmed };
    return { sent: true, text: answer.existing ? "You are already one of our streamers." : "Welcome! You are one of our streamers now.", url: answer.url };
  } catch {
    return { sent: false, text: unconfirmed };
  }
}

/** Sends one request to the team. `unconfirmed` is shown while nobody knows whether it arrived. */
export async function sendRequest(kind: string, fields: Record<string, string>, unconfirmed: string): Promise<SendResult> {
  try {
    const response = await fetch("/api/me/requests", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, fields }),
    });
    const answer = await response.json();
    if (!response.ok) return { sent: false, text: PROBLEMS[answer.code] ?? unconfirmed };
    if (answer.existing) return { sent: false, text: "You already have an open chat for this, so your text was not sent. Continue there.", url: answer.url };
    if (answer.pending) return { sent: false, text: unconfirmed };
    return kind === "suggestion" || kind === "game"
      ? { sent: true, text: "Thanks! Your suggestion is with the team." }
      : { sent: true, text: "Sent. The team answers in your private chat in Discord.", url: answer.url };
  } catch {
    return { sent: false, text: unconfirmed };
  }
}
