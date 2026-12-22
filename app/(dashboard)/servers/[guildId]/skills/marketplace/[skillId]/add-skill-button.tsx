"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SkillInstallResult } from "../../../../../../../lib/platform-types";

export function AddSkillButton({
  action,
  skillName,
}: {
  action: () => Promise<SkillInstallResult>;
  skillName: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<SkillInstallResult | null>(null);

  async function install() {
    setPending(true);
    setResult(null);
    try {
      const next = await action();
      setResult(next);
      if (next.ok) {
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button className="button primary" disabled={pending} onClick={install}>
        {pending ? "Adding..." : "Add " + skillName + " to server"}
      </button>
      {result ? (
        <p className="muted">{result.message}</p>
      ) : null}
    </div>
  );
}
