import type { SceneName } from "../components/scene";

export type StreamerBenefit = { title: string; text: string; scene: SceneName };

/**
 * What streamers get. The owner approved these texts on 2026-12-31, and the Discord server uses the same ones: change both together.
 * Only what exists today. Not yet: clips on this website, clips made by a machine, live notices. The team makes clips by hand,
 * so promise no number and no deadline.
 */
export const streamerPromise = "You bring the stream. We help with clips, ideas and people to play with.";

const clips = "If you want, we turn moments from your stream into clips for our TikTok and YouTube. Only with your OK";
const ideas: StreamerBenefit = {
  title: "Help with ideas", scene: "stream-ideas",
  text: "Not sure what to stream next? Ask us or the community. We love hosting events with you.",
};
const team: StreamerBenefit = {
  title: "Streamers to team up with", scene: "stream-team",
  text: "Find someone your size and plan something together. We’re happy to help you pull off longer projects too.",
};

export const homeBenefits: StreamerBenefit[] = [
  { title: "People to play with", scene: "stream-together", text: "Get your own regular slot. The community joins in, and everyone who signs up gets a reminder." },
  { title: "Clips of your best moments", scene: "stream-clips", text: `${clips}.` },
  ideas,
  team,
];

export const allBenefits: StreamerBenefit[] = [
  { title: "Your own slot", scene: "stream-together", text: "A regular time to play with the community. It is in our streamer schedule, and members can join in." },
  { title: "Clips of your best moments", scene: "stream-clips", text: `${clips}, and you can change your mind.` },
  ideas,
  team,
  { title: "Your streamer card", scene: "stream-card", text: "Your channel, your games and your usual times in our Discord, and on this website if you want." },
  { title: "A place to talk shop", scene: "stream-lounge", text: "A lounge just for streamers and our team, for setup, tools and growth." },
];
