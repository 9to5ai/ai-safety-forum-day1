"use client";
import { useState } from "react";

export default function PolicyActivation({ policyId, activeVersion }: { policyId: string; activeVersion: number }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function activate() {
    setBusy(true);
    const response = await fetch(`/api/policies/${policyId}/activate`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ version: activeVersion, expectedActiveVersion: activeVersion }) });
    const body = await response.json();
    setBusy(false);
    setMessage(response.ok ? `Policy v${body.activeVersion} confirmed active.` : body.error);
  }
  return <div className="policyAction"><button className="secondaryButton" onClick={activate} disabled={busy}>{busy ? "Checking…" : `Confirm v${activeVersion} active`}</button>{message && <small>{message}</small>}</div>;
}

