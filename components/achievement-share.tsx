"use client";

import { useState } from "react";
import { drawAchievement } from "../lib/achievement-card";
import { PictureSheet } from "./picture-sheet";

type Card = { name: string; picture: string; lines: string[] };

const fileName = (name: string) => `gamerhq-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.png`;

/** Shows the picture of an unlocked achievement to save or to share. It is drawn in the browser and never sent to us. */
export function AchievementShare(card: Card) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="ghost share-achievement" aria-label={`Share ${card.name}`} onClick={() => setOpen(true)}>Share</button>
      {open && (
        <PictureSheet
          title="Share your achievement" label={`${card.name}, unlocked at GamerHQ`} file={fileName(card.name)}
          content={card} draw={drawAchievement} onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
