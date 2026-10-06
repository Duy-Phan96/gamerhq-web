export type DiscordOAuthConfig = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  sessionSecret: string;
};

function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getDiscordOAuthConfig(): DiscordOAuthConfig {
  return {
    clientId: requiredEnv("DISCORD_CLIENT_ID"),
    clientSecret: requiredEnv("DISCORD_CLIENT_SECRET"),
    redirectUri: requiredEnv("DISCORD_REDIRECT_URI"),
    sessionSecret: requiredEnv("SESSION_SECRET"),
  };
}
