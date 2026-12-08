"use client";

import React, { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { acceptInvite } from "../actions";

export type InviteDetails = { inviter: string; organisation: string; role: string };

export function AcceptInvite({ invite, token }: { invite: InviteDetails; token: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onAccept() {
    setError(null);
    setBusy(true);
    const result = await acceptInvite({ token });
    setBusy(false);
    if (result.error) return setError(result.error);
    window.location.href = "/set-password";
  }

  return (
    <div className="flex flex-col gap-6">
      {error && (
        <Alert className="rounded-md border-danger/30 bg-danger-soft">
          <AlertDescription className="text-xs text-danger">{error}</AlertDescription>
        </Alert>
      )}

      <dl className="flex flex-col rounded-lg border border-border bg-card px-4">
        {[
          ["Invited by", invite.inviter],
          ["Organisation", invite.organisation],
          ["Your role", invite.role],
        ].map(([label, value], i, all) => (
          <div
            key={label}
            className={`flex items-center justify-between gap-4 py-3.5 ${i < all.length - 1 ? "border-b border-border" : ""}`}
          >
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm font-medium tracking-tight capitalize">{value}</dd>
          </div>
        ))}
      </dl>

      <Button onClick={onAccept} disabled={busy} className="h-9 w-full">
        {busy ? "Accepting…" : "Accept invitation"}
      </Button>
    </div>
  );
}