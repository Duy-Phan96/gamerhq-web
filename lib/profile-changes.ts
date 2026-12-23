/** Shared by server and browser: a member's profile and what differs from the saved one. */
export type Profile = {
  name: string;
  /** `url` is the game's own Discord channel, if this member can open it. */
  games: { id: string; name: string; tags: string[]; selected: boolean; url: string | null }[];
  groups: { id: string; single: boolean; options: { key: string; label: string; selected: boolean }[] }[];
  texts: Record<TextName, { value: string; limit: number }>;
  leaderboard: boolean;
};
export const TEXT_NAMES = ["about", "interests", "lookingFor"] as const;
export type TextName = (typeof TEXT_NAMES)[number];
export type Draft = {
  games: string[];
  options: string[];
  texts: Record<TextName, string>;
  leaderboard: boolean;
};
export const SECTIONS = ["games", "options", "texts", "leaderboard"] as const;
export type Section = (typeof SECTIONS)[number];

export function draftOf(profile: Profile): Draft {
  const { about, interests, lookingFor } = profile.texts;
  return {
    games: profile.games.filter((game) => game.selected).map((game) => game.id),
    options: profile.groups.flatMap((group) => group.options.filter((option) => option.selected).map((option) => option.key)),
    texts: { about: about.value, interests: interests.value, lookingFor: lookingFor.value },
    leaderboard: profile.leaderboard,
  };
}

const difference = (saved: string[], wanted: string[]) => ({
  add: wanted.filter((item) => !saved.includes(item)),
  remove: saved.filter((item) => !wanted.includes(item)),
});

/** The requests that turn the saved profile into the wanted one, and how many things change. */
export function changesBetween(saved: Draft, wanted: Draft): { count: number; requests: { section: Section; body: object }[] } {
  const requests: { section: Section; body: object }[] = [];
  let count = 0;
  for (const section of ["games", "options"] as const) {
    const body = difference(saved[section], wanted[section]);
    if (body.add.length + body.remove.length === 0) continue;
    count += body.add.length + body.remove.length;
    requests.push({ section, body });
  }
  const texts = TEXT_NAMES.filter((name) => saved.texts[name] !== wanted.texts[name]);
  if (texts.length) {
    count += texts.length;
    requests.push({ section: "texts", body: wanted.texts });
  }
  if (saved.leaderboard !== wanted.leaderboard) {
    count += 1;
    requests.push({ section: "leaderboard", body: { visible: wanted.leaderboard } });
  }
  return { count, requests };
}
