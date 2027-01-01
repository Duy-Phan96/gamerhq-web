/**
 * A page per kind of game, for people who look for company but have no game in mind yet. Only kinds with enough games
 * and a text of their own: pages that differ in one word help nobody. Group sizes follow lib/game-texts.ts.
 */
import { gameInfo, type Kind } from "./game-info.ts";

export const MIN_GAMES = 6;

export type KindPage = {
  slug: string;
  kind: Kind | "Co-op";
  /** As in "Find people to play … with". */
  plural: string;
  intro: string;
  tips: [title: string, text: string][];
  /** Games for a first evening, each with the reason. */
  first: [game: string, why: string][];
};

export const KIND_PAGES: KindPage[] = [
  {
    slug: "co-op", kind: "Co-op", plural: "co-op games",
    intro: "Everybody on the same side: you share the work, the loot and the blame. Co-op is the easiest way to get to know someone, because you always have something to talk about.",
    tips: [
      ["Count heads first", "Many co-op games stop at four. With five people, pick a game with room for more or make two groups."],
      ["Say what you want from it", "Hard mode or just a good time? One sentence at the start saves the evening."],
      ["Keep the world for the group", "If you share a save, agree that nobody plays ahead. Then everyone sees the good parts."],
    ],
    first: [
      ["Deep Rock Galactic", "One to four players and a friendly crowd. You are useful from the first mission."],
      ["Helldivers 2", "Squads of up to four, short missions and a lot of laughing about friendly fire."],
      ["Stardew Valley", "Up to eight people on one farm, as calm as you like."],
    ],
  },
  {
    slug: "survival", kind: "Survival", plural: "survival games",
    intro: "You start with nothing, and the first night comes too soon. Survival games are long and sometimes unfair, and that is why a base feels like home once you built it with others.",
    tips: [
      ["Start a fresh world", "Nobody likes to join a finished base. A new world puts everyone at the same point."],
      ["Ask who hosts", "On a friend's PC the world is only open while they play. A server is open all week."],
      ["Against nature or against players", "Decide that before you start. It changes everything about the game."],
    ],
    first: [
      ["Valheim", "Made for one to ten players, with a boss as the next goal for the group."],
      ["Enshrouded", "Up to 16 people share one world, and building is a joy."],
      ["Don't Starve Together", "Small, mean and made for groups. Surviving the first winter is a good first goal."],
    ],
  },
  {
    slug: "shooter", kind: "Shooter", plural: "shooters",
    intro: "Good aim wins a duel, talking wins the match. Here you find a duo for ranked, a full squad for the evening, or people who just want to warm up and have a laugh.",
    tips: [
      ["Name rank, region and platform", "These three decide if you can queue together at all. Put them in your first message."],
      ["Short calls", "Where, how many, how hurt. Everything else can wait until the round is over."],
      ["Warm up together", "Two relaxed rounds show if you fit, before ranked points are at stake."],
    ],
    first: [
      ["Overwatch 2", "Every role is needed, so there is a place for people who do not like to aim, too."],
      ["Valorant", "A duo is enough to start, and a full five is the goal."],
      ["Apex Legends", "Squads of three: you only need two people to make a team."],
    ],
  },
  {
    slug: "rpg", kind: "RPG", plural: "role-playing games",
    intro: "Builds, bosses and stories that take weeks. Many role-playing games work alone, but the hard fights, the trading and the talk about your character are better in company.",
    tips: [
      ["Meet at the same level", "Far apart, one of you is bored and the other one dead. A second character for the group solves that."],
      ["Agree on the pace of the story", "Some read every line, others skip. Both are fine, just not in the same group."],
      ["Fix a day", "A campaign lives from coming back. The same evening every week works better than \"soon\"."],
    ],
    first: [
      ["Baldur's Gate 3", "Up to four people share one campaign, and every choice is worth a discussion."],
      ["Path of Exile 2", "Groups of up to six, and always someone who looks over your build."],
      ["Monster Hunter Wilds", "Up to four hunters, one monster, and new armour at the end."],
    ],
  },
  {
    slug: "mmo", kind: "MMO", plural: "MMOs",
    intro: "Thousands of people in one world, and still you can be alone in it. A few familiar names change that: for the first dungeon, the raid on Thursday, or an hour of fishing and talking.",
    tips: [
      ["Check server and region", "In many MMOs friends have to be on the same server. Ask before you create a character."],
      ["Newcomers are welcome", "Say that it is your first time. Most veterans enjoy showing someone around."],
      ["Small group first, guild later", "Play a few evenings together before you look for a guild that suits you all."],
    ],
    first: [
      ["Final Fantasy XIV", "One character can learn every job, and dungeons take only four people."],
      ["Guild Wars 2", "No monthly fee, and you can come back after a break without having missed the train."],
      ["World of Warcraft", "Always something to do for five people, from the first dungeon to Mythic+."],
    ],
  },
  {
    slug: "horror", kind: "Horror", plural: "horror games",
    intro: "Scary alone, scary and very funny together. In a horror game the best moments are the screams in voice chat and the person who swore they would not run away.",
    tips: [
      ["Voice is half the game", "Several of these games use the distance between players for the sound. Use headphones, and trust nobody in the dark."],
      ["Mix brave and careful", "Someone has to go first, and someone has to remember the way out."],
      ["Say what is too much", "Tell the group if something is no fun for you. There is always another game to play."],
    ],
    first: [
      ["Phasmophobia", "Up to four investigators, and beginners can watch the cameras from the van."],
      ["Lethal Company", "Four people, one quota and plenty of ways to lose a colleague."],
      ["R.E.P.O.", "Up to six players carry a piano. What could go wrong."],
    ],
  },
  {
    slug: "party", kind: "Party", plural: "party games",
    intro: "No preparation, no roles to learn, and nobody minds if you lose. Party games are made for the evening when you do not know each other yet, and for the last half hour before bed.",
    tips: [
      ["More people, more fun", "Ask in the chat an hour before. Many join when they see that a round is forming."],
      ["Let people come and go", "Rounds are short. Leave after three, or stay for ten."],
      ["Everybody in voice", "You do not have to say much, but the jokes only work if you can hear them."],
    ],
    first: [
      ["Among Us", "Takes 4 to 15 players, so a whole lobby can come from our Discord."],
      ["Fall Guys", "Quick rounds and no rules to explain."],
      ["PEAK", "Up to four friends climb one mountain and pull each other up."],
    ],
  },
  {
    slug: "strategy", kind: "Strategy", plural: "strategy games",
    intro: "Plans, alliances and the one turn too many. Strategy players are often hard to find, because a game needs time and someone who keeps going even when it looks bad.",
    tips: [
      ["Agree on the length", "An hour or three evenings? Say it before the first move, and nobody has to leave in the middle."],
      ["Learn against the computer", "Play a round together against the AI. It is the quickest way to learn from someone better."],
      ["Lose politely", "Talk about the game afterwards. That is where you learn the most, and how you find a partner for the next one."],
    ],
    first: [
      ["Age of Empires", "Team games against the computer are a good start, and someone can explain the first ten minutes."],
      ["StarCraft II", "Co-op missions for two are an easy way in."],
      ["Stellaris", "A galaxy for a group that likes to make promises and break them."],
    ],
  },
  {
    slug: "simulation", kind: "Simulation", plural: "simulation games",
    intro: "Trucks, fields, factories and race cars, with time to think and to talk. Simulation games are the quiet corner of GamerHQ: you do your work side by side and chat about your day.",
    tips: [
      ["Same mods, same version", "Most trouble with joining comes from mods. Share the list before the evening."],
      ["Give everyone a job", "One drives, one builds, one keeps an eye on the money. Then nobody stands around."],
      ["Quiet company counts, too", "You can sit in voice and say little. Many do exactly that."],
    ],
    first: [
      ["Euro Truck Simulator 2", "Convoy mode puts friends on the same road."],
      ["Farming Simulator 25", "One farm has work for everyone, from the field to the cows."],
      ["Satisfactory", "A shared factory that grows even with one evening a week."],
    ],
  },
];

const belongs = (page: KindPage) => ({ name, tags }: { name: string; tags: string[] }) => {
  const { kinds, coop } = gameInfo(name, tags);
  return page.kind === "Co-op" ? coop : kinds.some((kind) => kind === page.kind);
};

export const gamesOfKind = <T extends { name: string; tags: string[] }>(page: KindPage, games: T[]): T[] => games.filter(belongs(page));

/** The pages that have enough games right now. */
export const kindPages = (games: { name: string; tags: string[] }[]): KindPage[] =>
  KIND_PAGES.filter((page) => gamesOfKind(page, games).length >= MIN_GAMES);
