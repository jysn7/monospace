"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/forms/form-field";
import { moveDeal } from "../actions";
import type { LostReason } from "../queries";

const ring = "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";

export function LostReasonSheet({
  open,
  onOpenChange,
  dealId,
  stageId,
  reasons,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  dealId: string;
  stageId: string;
  reasons: LostReason[];
}) {
  const router = useRouter();
  const [reasonId, setReasonId] = useState(reasons[0]?.id ?? "");
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setReasonId(reasons[0]?.id ?? "");
      setError(null);
    }
  }, [open, reasons]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  function submit() {
    setError(null);
    start(async () => {
      const { error } = await moveDeal({ dealId, stageId, lostReasonId: reasonId });
      if (error) { setError(error); return; }
      onOpenChange(false);
      router.refresh();
    });
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm md:items-center md:p-4"
      onClick={() => onOpenChange(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lost-heading"
        className="flex w-full max-w-sm flex-col overflow-hidden rounded-t-lg border border-border bg-background md:rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden="true" className="h-0.5 shrink-0 bg-linear-to-r from-sun via-berry to-grape" />

        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <h2 id="lost-heading" className="text-base font-semibold tracking-tight">
              Why was this deal lost?
            </h2>
            <button
              onClick={() => onOpenChange(false)}
              aria-label="Close"
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {error && <p className="text-xs text-danger">{error}</p>}

          <FormField label="Reason" htmlFor="lost-reason">
            <select
              id="lost-reason"
              value={reasonId}
              onChange={(e) => setReasonId(e.target.value)}
              className={`h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none ${ring}`}
            >
              {reasons.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </FormField>

          <Button
            variant="default"
            onClick={submit}
            disabled={busy || !reasonId}
            className="w-full"
          >
            {busy ? "Moving…" : "Mark as lost"}
          </Button>
        </div>
      </div>
    </div>
  );
}