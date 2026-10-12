import Link from "next/link";

const errorMessages: Record<string, string> = {
  discord_denied: "Discord sign-in was cancelled.",
  invalid_oauth_callback: "The Discord callback was incomplete. Please try again.",
  invalid_oauth_state: "The sign-in session expired or could not be verified. Please try again.",
  token_exchange_failed: "Discord could not complete sign-in. Please try again.",
  discord_profile_failed: "Discord signed you in, but GamerHQ could not load your profile.",
  discord_unavailable: "Discord is temporarily unavailable. Please try again shortly.",
  session_expired: "Your Discord session expired. Please sign in again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const message = error
    ? errorMessages[error] ?? "Discord sign-in failed. Please try again."
    : null;

  return (
    <section className="hero">
      <div className="eyebrow">Secure account access</div>
      <h1>Sign in with Discord</h1>
      <p className="muted">
        GamerHQ uses Discord to identify you and securely checks which connected
        servers you are allowed to manage. Discord and Host credentials remain
        server-side.
      </p>
      {message ? <p className="badge">{message}</p> : null}
      <Link className="button primary" href="/api/auth/discord/start">
        Continue with Discord
      </Link>
    </section>
  );
}
