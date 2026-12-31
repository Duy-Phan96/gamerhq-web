/** Draws the pictures members can share on a canvas of 1200 × 1200, in the browser of the member. */
import { ROOF_EDGE, roof } from "../components/houses";
import { BACK, DARK, FRONT, LIT } from "./share-scene";

const SIZE = 1200;
const SCENE = 630;

const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => reject(new Error(`${src} did not load`));
  image.src = src;
});

/** Breaks a text into lines that fit, at most `most`; the last one ends with … when words are left. */
export function wrap(text: string, fits: (line: string) => boolean, most: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && fits(longer)) lines[lines.length - 1] = longer;
    else if (lines.length < most) lines.push(word);
    else {
      let last = lines[most - 1];
      while (last && !fits(`${last} …`)) last = last.split(" ").slice(0, -1).join(" ");
      lines[most - 1] = `${last} …`.trim();
      break;
    }
  }
  return lines;
}

/** What every picture of a member starts with: our houses in the evening, the logo and the address. */
async function start(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d")!;
  const family = getComputedStyle(canvas).fontFamily;
  const [logo] = await Promise.all([load("/logo-192.png"), document.fonts.load(`700 80px ${family}`), document.fonts.load(`500 40px ${family}`)]);
  context.fillStyle = "#1a315a";
  context.fillRect(0, 0, SIZE, SIZE);
  context.save();
  context.translate(0, SIZE - SCENE);
  const fill = (paths: string[], color: string) => { context.fillStyle = color; paths.forEach((path) => context.fill(new Path2D(path))); };
  fill(BACK, "#21406f");
  fill(FRONT, "#0b1d36");
  const edge = context.createLinearGradient(0, 0, SIZE, 0);
  ROOF_EDGE.forEach((color, i) => edge.addColorStop(i / 2, color));
  Object.assign(context, { strokeStyle: edge, lineWidth: 5, lineJoin: "round", lineCap: "round" });
  FRONT.forEach((path) => context.stroke(new Path2D(roof(path))));
  const windows = (places: number[][], color: string) => {
    context.fillStyle = color;
    for (const [x, y] of places) { context.beginPath(); context.roundRect(x, y, 28, 28, 6); context.fill(); }
  };
  windows(DARK, "#28487f");
  windows(LIT, "#f7c544");
  context.restore();

  context.drawImage(logo, 56, 48, 84, 84);
  context.fillStyle = "#ffffff";
  context.textBaseline = "middle";
  context.font = `700 42px ${family}`;
  context.fillText("GamerHQ", 156, 92);
  context.textAlign = "right";
  context.font = `500 34px ${family}`;
  context.fillStyle = "#d6e3ff";
  context.fillText("gamerhq.app", SIZE - 60, 92);
  context.textAlign = "center";
  return { context, family };
}

const finish = (canvas: HTMLCanvasElement) => new Promise<Blob>((resolve, reject) =>
  canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No picture"))), "image/png"));

export async function drawAchievement(canvas: HTMLCanvasElement, { name, picture, lines: [description, standing] }: { name: string; picture: string; lines: string[] }): Promise<Blob> {
  const [{ context, family }, badge] = await Promise.all([start(canvas), load(picture)]);

  context.drawImage(badge, (SIZE - 384) / 2, 170, 384, 384);
  let y = 612;
  const write = (text: string, weight: number, size: number, color: string, most: number, height: number) => {
    context.font = `${weight} ${size}px ${family}`;
    context.fillStyle = color;
    for (const line of wrap(text, (part) => context.measureText(part).width <= SIZE - 160, most)) {
      context.fillText(line, SIZE / 2, y);
      y += height;
    }
  };
  write("Achievement unlocked", 500, 36, "#f7c544", 1, 72);
  write(name, 700, name.length > 22 ? 64 : 80, "#ffffff", 2, 78);
  write(description ?? "", 500, 36, "#d6e3ff", 2, 48);
  y += 8;
  write(standing ?? "", 700, 38, "#ffffff", 1, 48);

  return finish(canvas);
}

export type RecapPicture = { month: string; standing: string; facts: { value: string; label: string }[] };

/** One month of a member as a picture: numbers only, no name and no achievement by name, so that a hidden one stays hidden. */
export async function drawRecap(canvas: HTMLCanvasElement, { month, standing, facts }: RecapPicture): Promise<Blob> {
  const { context, family } = await start(canvas);
  const write = (text: string, x: number, y: number, weight: number, size: number, color: string) => {
    context.font = `${weight} ${size}px ${family}`;
    context.fillStyle = color;
    context.fillText(text, x, y);
  };
  write("My month at GamerHQ", SIZE / 2, 212, 500, 40, "#f7c544");
  write(month, SIZE / 2, 296, 700, 88, "#ffffff");
  write(standing, SIZE / 2, 382, 500, 40, "#d6e3ff");
  const [width, height, gap] = [500, 184, 24];
  facts.slice(0, 4).forEach(({ value, label }, i, shown) => {
    const alone = i === shown.length - 1 && i % 2 === 0;
    const x = alone ? (SIZE - width) / 2 : SIZE / 2 - width - gap / 2 + (i % 2) * (width + gap);
    const y = 452 + Math.floor(i / 2) * (height + gap);
    context.fillStyle = "#0b1d36";
    context.beginPath();
    context.roundRect(x, y, width, height, 28);
    context.fill();
    write(value, x + width / 2, y + 74, 700, 76, "#ffffff");
    write(label, x + width / 2, y + 138, 500, 34, "#d6e3ff");
  });
  return finish(canvas);
}
