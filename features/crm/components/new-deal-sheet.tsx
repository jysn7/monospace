"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { createDeal } from "../actions";

const ring = "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";

export function NewDealSheet({
  open,
  onOpenChange,
  orgId,
  companies,
  defaultCompanyId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  orgId: string;
  companies: { id: string; name: string }[];
  defaultCompanyId?: string;
}) {
  const router = useRouter();
  const [companyId, setCompanyId] = useState(defaultCompanyId ?? companies[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [onceOff, setOnceOff] = useState("");
  const [monthly, setMonthly] = useState("");
  const [expectedClose, setExpectedClose] = useState("");
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setCompanyId(defaultCompanyId ?? companies[0]?.id ?? "");
      setTitle("");
      setOnceOff("");
      setMonthly("");
      setExpectedClose("");
      setError(null);
    }
  }, [open, companies, defaultCompanyId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  function submit() {
    setError(null);
    start(async () => {
      const result = await createDeal({
        orgId,
        companyId,
        title,
        valueOnceOffCents: Math.round(parseFloat(onceOff || "0") * 100),
        valueMonthlyCents: Math.round(parseFloat(monthly || "0") * 100),
        currency: "ZAR",
        expectedCloseDate: expectedClose || null,
      });
      if (result.error) { setError(result.error); return; }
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
        aria-labelledby="new-deal-heading"
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-lg border border-border bg-background md:rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden="true" className="h-0.5 shrink-0 bg-linear-to-r from-sun via-berry to-grape" />

        <div className="flex flex-col gap-4 overflow-y-auto p-5">
          <div className="flex items-center justify-between">
            <h2 id="new-deal-heading" className="text-base font-semibold tracking-tight">
              New deal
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

          <FormField label="Company" htmlFor="nd-company">
            <select
              id="nd-company"
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className={`h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none ${ring}`}
            >
              {companies.length === 0 && <option value="">No companies available</option>}
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </FormField>

          <FormField label="Title" htmlFor="nd-title">
            <Input
              id="nd-title"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Website redesign + monthly retainer"
              className={`h-9 rounded-md ${ring}`}
            />
          </FormField>

          <div className="grid gap-3 md:grid-cols-2">
            <FormField label="Once-off value (ZAR)" htmlFor="nd-once">
              <Input
                id="nd-once"
                type="number"
                min="0"
                step="0.01"
                value={onceOff}
                onChange={(e) => setOnceOff(e.target.value)}
                className={`h-9 rounded-md ${ring}`}
              />
            </FormField>
            <FormField label="Monthly value (ZAR)" htmlFor="nd-monthly">
              <Input
                id="nd-monthly"
                type="number"
                min="0"
                step="0.01"
                value={monthly}
                onChange={(e) => setMonthly(e.target.value)}
                className={`h-9 rounded-md ${ring}`}
              />
            </FormField>
          </div>

          <FormField label="Expected close date" htmlFor="nd-date">
            <Input
              id="nd-date"
              type="date"
              value={expectedClose}
              onChange={(e) => setExpectedClose(e.target.value)}
              className={`h-9 rounded-md ${ring}`}
            />
          </FormField>

          <Button
            variant="default"
            onClick={submit}
            disabled={busy || !title.trim() || !companyId}
            className="w-full"
          >
            {busy ? "Creating…" : "Create deal"}
          </Button>
        </div>
      </div>
    </div>
  );
}