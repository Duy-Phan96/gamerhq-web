"use client";

import { useEffect, useRef, useState } from "react";
import { drawAchievement } from "../lib/achievement-card";

type Card = { name: string; picture: string; lines: string[] };

const fileName = (name: string) => `gamerhq-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.png`;

/** Shows the picture of an unlocked achievement to save or to share. It is drawn in the browser and never sent to us. */
export function AchievementShare(card: Card) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="ghost share-achievement" aria-label={`Share ${card.name}`} onClick={() => setOpen(true)}>Share</button>
      {open && <Sheet {...card} onClose={() => setOpen(false)} />}
    </>
  );
}

function Sheet({ name, picture, lines, onClose }: Card & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const key = lines.join("\n");

  useEffect(() => {
    let current = true;
    if (!dialog.current?.open) dialog.current?.showModal();
    drawAchievement(canvas.current!, { name, picture, lines: key.split("\n") })
      .then((blob) => { if (current) setFile(new File([blob], fileName(name), { type: "image/png" })); })
      .catch(() => { if (current) setMessage("The picture could not be drawn. Please try again."); });
    return () => { current = false; };
  }, [name, picture, key]);

  function save() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file!);
    link.download = file!.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  }
  async function share() {
    try {
      await navigator.share({ files: [file!] });
    } catch (error) {
      if ((error as Error).name !== "AbortError") setMessage("Sharing did not work. Save the picture instead.");
    }
  }
  const canShare = file && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });

  return (
    <dialog ref={dialog} className="share-sheet" aria-label={`Share ${name}`} onClose={onClose}>
      <h2>Share your achievement</h2>
      <canvas ref={canvas} width={1200} height={1200} role="img" aria-label={`${name}, unlocked at GamerHQ`} />
      <div className="buttons">
        {canShare && <button type="button" className="cta" onClick={share}>Share picture</button>}
        <button type="button" className={canShare ? "ghost" : "cta"} disabled={!file} onClick={save}>Save picture</button>
        <button type="button" className="ghost" onClick={() => dialog.current?.close()}>Close</button>
      </div>
      <p role="status">{message}</p>
    </dialog>
  );
}
