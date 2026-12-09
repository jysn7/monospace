"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { updateCompany } from "../actions";
import type { CompanyDetail, LeadSource } from "../queries";

const STAGES = ["lead", "prospect", "client", "churned", "lost"] as const;
const ring = "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";

export function EditCompanySheet({
  open,
  onOpenChange,
  company,
  sources,
  teamMembers,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  company: CompanyDetail;
  sources: LeadSource[];
  teamMembers: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [name, setName] = useState(company.name);
  const [website, setWebsite] = useState(company.website ?? "");
  const [industry, setIndustry] = useState(company.industry ?? "");
  const [city, setCity] = useState(company.city ?? "");
  const [lifecycle, setLifecycle] = useState(company.lifecycle_stage);
  const [sourceId, setSourceId] = useState(company.source_id ?? "");
  const [ownerId, setOwnerId] = useState(company.owner_user_id ?? "");
  const [notes, setNotes] = useState(company.notes ?? "");
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(company.name);
    setWebsite(company.website ?? "");
    setIndustry(company.industry ?? "");
    setCity(company.city ?? "");
    setLifecycle(company.lifecycle_stage);
    setSourceId(company.source_id ?? "");
    setOwnerId(company.owner_user_id ?? "");
    setNotes(company.notes ?? "");
    setError(null);
  }, [open, company]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  function submit() {
    setError(null);
    start(async () => {
      const { error } = await updateCompany({
        companyId: company.id,
        name, website, industry, city, lifecycle,
        sourceId: sourceId || null,
        ownerUserId: ownerId || null,
        notes,
      });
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
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-lg border border-border bg-background md:rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden="true" className="h-0.5 shrink-0 bg-linear-to-r from-sun via-berry to-grape" />

        <div className="flex flex-col gap-4 overflow-y-auto p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-tight">Edit company</h2>
            <button
              onClick={() => onOpenChange(false)}
              aria-label="Close"
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {error && <p className="text-xs text-danger">{error}</p>}

          <FormField label="Name" htmlFor="ec-name">
            <Input id="ec-name" value={name} onChange={(e) => setName(e.target.value)} className={`h-9 rounded-md ${ring}`} />
          </FormField>

          <div className="grid gap-3 md:grid-cols-2">
            <FormField label="Website" htmlFor="ec-website">
              <Input id="ec-website" value={website} onChange={(e) => setWebsite(e.target.value)} className={`h-9 rounded-md ${ring}`} />
            </FormField>
            <FormField label="Industry" htmlFor="ec-industry">
              <Input id="ec-industry" value={industry} onChange={(e) => setIndustry(e.target.value)} className={`h-9 rounded-md ${ring}`} />
            </FormField>
            <FormField label="City" htmlFor="ec-city">
              <Input id="ec-city" value={city} onChange={(e) => setCity(e.target.value)} className={`h-9 rounded-md ${ring}`} />
            </FormField>
            <FormField label="Stage" htmlFor="ec-stage">
              <select id="ec-stage" value={lifecycle} onChange={(e) => setLifecycle(e.target.value as typeof lifecycle)}
                className={`h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none ${ring}`}>
                {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>
            <FormField label="Source" htmlFor="ec-source">
              <select id="ec-source" value={sourceId} onChange={(e) => setSourceId(e.target.value)}
                className={`h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none ${ring}`}>
                <option value="">— None —</option>
                {sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </FormField>
            <FormField label="Owner" htmlFor="ec-owner">
              <select id="ec-owner" value={ownerId} onChange={(e) => setOwnerId(e.target.value)}
                className={`h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none ${ring}`}>
                <option value="">— None —</option>
                {teamMembers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </FormField>
          </div>

          <FormField label="Notes" htmlFor="ec-notes">
            <textarea id="ec-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
              className={`w-full rounded-md border border-border bg-background p-2 text-sm outline-none ${ring}`} />
          </FormField>

          <Button variant="default" onClick={submit} disabled={busy || !name.trim()} className="w-full">
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
}