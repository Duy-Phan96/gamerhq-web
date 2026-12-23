/** Shared by server and browser: the weekly vote for the next game night. */
export type VoteGame = { id: string; name: string; votes: number };
export type GameVote = { endsAt: string; own: string | null; games: VoteGame[]; last: { games: string[]; votes: number } | null };

const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

export function parseVote(body: unknown): GameVote | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (!Array.isArray(data?.games) || Number.isNaN(Date.parse(data.endsAt))) return null;
  const winners = Array.isArray(data.last?.games) ? data.last.games.filter((name: unknown) => typeof name === "string") : [];
  return {
    endsAt: data.endsAt,
    own: typeof data.own === "string" ? data.own : null,
    games: data.games
      .filter((game: VoteGame | null) => typeof game?.id === "string" && typeof game.name === "string" && count(game.votes))
      .map(({ id, name, votes }: VoteGame) => ({ id, name, votes })),
    last: winners.length && count(data.last.votes) ? { games: winners, votes: data.last.votes } : null,
  };
}

/** Games with votes, the most first. */
export const standings = (games: VoteGame[]) =>
  games.filter((game) => game.votes > 0).sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));
