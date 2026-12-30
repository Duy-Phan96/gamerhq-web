/** Draws the picture of one achievement on a canvas of 1200 × 1200, in the browser of the member. */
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

export async function drawAchievement(canvas: HTMLCanvasElement, { name, picture, lines: [description, standing] }: { name: string; picture: string; lines: string[] }): Promise<Blob> {
  const context = canvas.getContext("2d")!;
  const family = getComputedStyle(canvas).fontFamily;
  const [badge, logo] = await Promise.all([load(picture), load("/logo-192.png"), document.fonts.load(`700 80px ${family}`), document.fonts.load(`500 40px ${family}`)]);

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

  context.drawImage(badge, (SIZE - 384) / 2, 170, 384, 384);
  context.textAlign = "center";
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

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No picture"))), "image/png"));
}
