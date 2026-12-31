"use client";

import { useState } from "react";

export type BoxChoice = { label: string; path: string; code: string };

/** Preview of the event box in both looks, and the code to copy. */
export function BoxCode({ choices, height }: { choices: BoxChoice[]; height: number }) {
  const [look, setLook] = useState(choices[0].label);
  const [message, setMessage] = useState("");
  const { path, code } = choices.find(({ label }) => label === look)!;
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("Code copied");
    } catch {
      setMessage("Select the code and copy it.");
    }
  }
  return (
    <div className="box-code">
      <iframe src={path} title="Preview of the event box" height={height} />
      <div>
        <fieldset>
          <legend>Look</legend>
          <div className="picks">
            {choices.map(({ label }) => (
              <label key={label}><input type="radio" name="look" checked={look === label} onChange={() => { setLook(label); setMessage(""); }} />{label}</label>
            ))}
          </div>
        </fieldset>
        <div className="entry">
          <label htmlFor="box-code">Code for your website</label>
          <textarea id="box-code" readOnly rows={8} value={code} onFocus={(event) => event.target.select()} />
        </div>
        <div className="buttons">
          <button type="button" className="cta" onClick={copy}>Copy code</button>
          <span className="shared" role="status">{message}</span>
        </div>
      </div>
    </div>
  );
}
