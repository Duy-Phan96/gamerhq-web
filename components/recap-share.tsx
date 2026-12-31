"use client";

import { useState } from "react";
import { drawRecap, type RecapPicture } from "../lib/achievement-card";
import { PictureSheet } from "./picture-sheet";

/** The picture is only drawn after a press on the button, in the browser. */
export function RecapShare({ file, ...content }: RecapPicture & { file: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="cta" onClick={() => setOpen(true)}>Share as picture</button>
      {open && (
        <PictureSheet
          title="Share your month" label={`${content.month} at GamerHQ: ${content.facts.map(({ value, label }) => `${value} ${label}`).join(", ")}`} file={file}
          content={content} draw={drawRecap} onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
