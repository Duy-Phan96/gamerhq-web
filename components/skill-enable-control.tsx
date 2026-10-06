"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SkillLifecycleResult } from "../lib/platform-types";

type LifecycleAction = (enabled: boolean) => Promise<SkillLifecycleResult>;

export function SkillEnableControl({
  skillName,
  enabled,
  configured,
  missingCapabilities,
  action,
}: {
  skillName: string;
  enabled: boolean;
  configured: boolean;
  missingCapabilities: string[];
  action: LifecycleAction;
}) {
  const router = useRouter();
  const [reviewing, setReviewing] = useState(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<SkillLifecycleResult | null>(null);
  const targetEnabled = !enabled;
  const blockedByConfiguration = targetEnabled && !configured;
  const blockedByCapabilities = targetEnabled && missingCapabilities.length > 0;
  const blocked = blockedByConfiguration || blockedByCapabilities;

  async function confirm() {
    setPending(true);
    setResult(null);
    try {
      const response = await action(targetEnabled);
      setResult(response);
      if (response.ok) {
        setReviewing(false);
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  if (!reviewing) {
    return (
      <div>
        <button
          className={enabled ? "button" : "button primary"}
          onClick={() => {
            setResult(null);
            setReviewing(true);
          }}
        >
          {enabled ? "Disable Skill" : "Enable Skill"}
        </button>
        {!enabled && !configured ? (
          <p className="muted">Configure this Skill before enabling Runtime execution.</p>
        ) : null}
        {result ? <p className="muted">{result.message}</p> : null}
      </div>
    );
  }

  return (
    <div className="card">
      <div className="eyebrow">Review Skill state</div>
      <h2>{targetEnabled ? "Enable" : "Disable"} {skillName}?</h2>
      <p className="muted">
        {targetEnabled
          ? "Enabling allows the GamerHQ Runtime to execute this Skill for this server."
          : "Disabling stops Runtime execution for this server. Skill-owned configuration is kept so it can be restored when re-enabled."}
      </p>

      {blockedByConfiguration ? (
        <div className="section">
          <strong>Configure first</strong>
          <p className="muted">
            Save a valid configuration before enabling Runtime execution for this server.
          </p>
        </div>
      ) : null}

      {blockedByCapabilities ? (
        <div className="section">
          <strong>Missing host capabilities</strong>
          <p className="muted">{missingCapabilities.join(", ")}</p>
        </div>
      ) : null}

      {result && !result.ok ? (
        <p className="muted">{result.message}</p>
      ) : null}

      <div className="actions">
        <button
          className="button primary"
          disabled={pending || blocked}
          onClick={confirm}
        >
          {pending
            ? "Applying..."
            : targetEnabled
              ? "Confirm enable"
              : "Confirm disable"}
        </button>
        <button
          className="button"
          disabled={pending}
          onClick={() => {
            setReviewing(false);
            setResult(null);
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
