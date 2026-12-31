import type { StreamerBenefit } from "../lib/streamer-benefits";
import { Scene } from "./scene";

/** What streamers get, each with its own picture. */
export function StreamerBenefits({ benefits }: { benefits: StreamerBenefit[] }) {
  return (
    <ul className="benefits">
      {benefits.map(({ title, text, scene }) => <li key={title}><Scene name={scene} /><h3>{title}</h3><p>{text}</p></li>)}
    </ul>
  );
}
