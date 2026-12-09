"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { updateContact } from "../actions";
import type { ContactRow } from "../queries";

const ring = "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";

export function EditContactSheet({
  open,
  onOpenChange,
  contact,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  contact: ContactRow | null;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && contact) {
      setFullName(contact.full_name);
      setEmail(contact.email ?? "");
      setPhone(contact.phone ?? "");
      setJobTitle(contact.job_title ?? "");
      setIsPrimary(contact.is_primary);
      setError(null);
    }
  }, [open, contact]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  function submit() {
    if (!contact) return;
    setError(null);
    start(async () => {
      const { error } = await updateContact({
        contactId: contact.id,
        companyId: contact.company_id,
        fullName,
        email,
        phone,
        jobTitle,
        isPrimary,
      });
      if (error) { setError(error); return; }
      onOpenChange(false);
      router.refresh();
    });
  }

  if (!open || !contact) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm md:items-center md:p-4"
      onClick={() => onOpenChange(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-contact-heading"
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-lg border border-border bg-background md:rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden="true" className="h-0.5 shrink-0 bg-linear-to-r from-sun via-berry to-grape" />

        <div className="flex flex-col gap-4 overflow-y-auto p-5">
          <div className="flex items-center justify-between">
            <h2 id="edit-contact-heading" className="text-base font-semibold tracking-tight">
              Edit contact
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

          <FormField label="Full name" htmlFor="ecn-name">
            <Input
              id="ecn-name"
              autoFocus
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={`h-9 rounded-md ${ring}`}
            />
          </FormField>

          <div className="grid gap-3 md:grid-cols-2">
            <FormField label="Email" htmlFor="ecn-email">
              <Input
                id="ecn-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`h-9 rounded-md ${ring}`}
              />
            </FormField>
            <FormField label="Phone" htmlFor="ecn-phone">
              <Input
                id="ecn-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`h-9 rounded-md ${ring}`}
              />
            </FormField>
          </div>

          <FormField label="Job title" htmlFor="ecn-title">
            <Input
              id="ecn-title"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className={`h-9 rounded-md ${ring}`}
            />
          </FormField>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="h-4 w-4 rounded-sm border-border"
            />
            Mark as primary contact
          </label>

          <Button
            variant="default"
            onClick={submit}
            disabled={busy || !fullName.trim()}
            className="w-full"
          >
            {busy ? "Saving…" : "Save contact"}
          </Button>
        </div>
      </div>
    </div>
  );
}