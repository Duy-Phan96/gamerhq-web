/** The pictures in public/pictures with their size. */
const SCENES = {
  "find-people": [400, 220], "pick-game": [400, 220], "voice-room": [400, 220], "game-night": [400, 220],
  "stream-together": [400, 220], "stream-clips": [400, 220], "stream-ideas": [400, 220], "stream-team": [400, 220],
  "stream-card": [400, 220], "stream-lounge": [400, 220],
  streaming: [640, 420], "streamer-apply": [240, 180], "streamer-card": [240, 180], "streamer-slot": [240, 180],
} as const;

export type SceneName = keyof typeof SCENES;

/** One of our own pictures: evening blue, white shapes, yellow only as light. Decoration, the text next to it says it all.
 * `first` is for a picture that is visible without scrolling: it loads at once. */
export function Scene({ name, first = false }: { name: SceneName; first?: boolean }) {
  const [width, height] = SCENES[name];
  // eslint-disable-next-line @next/next/no-img-element -- a small SVG file
  return <img className="scene" src={`/pictures/${name}.svg`} alt="" width={width} height={height} {...(first ? { fetchPriority: "high" } : { loading: "lazy" })} />;
}
