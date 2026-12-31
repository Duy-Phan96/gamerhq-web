"use client";

import { useEffect, useRef, useState } from "react";

/** Shows a picture to save or to share. It is drawn in the browser and never sent to us. */
export function PictureSheet<Content>({ title, label, file: name, content, draw, onClose }: {
  title: string;
  label: string;
  file: string;
  content: Content;
  draw: (canvas: HTMLCanvasElement, content: Content) => Promise<Blob>;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const key = JSON.stringify(content);

  useEffect(() => {
    let current = true;
    if (!dialog.current?.open) dialog.current?.showModal();
    draw(canvas.current!, JSON.parse(key))
      .then((blob) => { if (current) setFile(new File([blob], name, { type: "image/png" })); })
      .catch(() => { if (current) setMessage("The picture could not be drawn. Please try again."); });
    return () => { current = false; };
  }, [name, key, draw]);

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
    <dialog ref={dialog} className="share-sheet" aria-label={title} onClose={onClose}>
      <h2>{title}</h2>
      <canvas ref={canvas} width={1200} height={1200} role="img" aria-label={label} />
      <div className="buttons">
        {canShare && <button type="button" className="cta" onClick={share}>Share picture</button>}
        <button type="button" className={canShare ? "ghost" : "cta"} disabled={!file} onClick={save}>Save picture</button>
        <button type="button" className="ghost" onClick={() => dialog.current?.close()}>Close</button>
      </div>
      <p role="status">{message}</p>
    </dialog>
  );
}
