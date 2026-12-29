"use client";

import { useState } from "react";

/** Opens the share menu of the device, or copies the link where there is none. */
export function ShareLink({ title }: { title: string }) {
  const [message, setMessage] = useState("");
  async function share() {
    const url = location.origin + location.pathname;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      setMessage("Link copied");
    } catch (error) {
      if ((error as Error).name !== "AbortError") setMessage("Copy the address of this page to share it.");
    }
  }
  return (
    <>
      <button type="button" className="ghost" onClick={share}>Share</button>
      <span className="shared" role="status">{message}</span>
    </>
  );
}
