"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField, inputClass } from "@/components/forms/form-field";
import { createContact } from "../actions";

const empty = { fullName: "", email: "", phone: "", jobTitle: "", isPrimary: false };

export function NewContactSheet({
  open,
  onOpenChange,
  companyId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  companyId: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState(empty);
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(empty);
      setError(null);
    }
  }, [open]);

  const set =
    (key: "fullName" | "email" | "phone" | "jobTitle") =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !form.fullName.trim()) return;
    setError(null);
    start(async () => {
      const result = await createContact({
        companyId,
        ...form,
        fullName: form.fullName.trim(),
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !busy && onOpenChange(v)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New contact</DialogTitle>
          <DialogDescription>Add a person to this company.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-4">
          {error && (
            <p role="alert" className="text-xs text-danger">
              {error}
            </p>
          )}

          <FormField label="Full name" htmlFor="nc-name">
            <Input
              id="nc-name"
              autoFocus
              value={form.fullName}
              onChange={set("fullName")}
              placeholder="e.g. Thabo Mokoena"
              className={inputClass}
            />
          </FormField>

          <div className="grid gap-3 md:grid-cols-2">
            <FormField label="Email" htmlFor="nc-email">
              <Input
                id="nc-email"
                type="email"
                value={form.email}
                onChange={set("email")}
                className={inputClass}
              />
            </FormField>
            <FormField label="Phone" htmlFor="nc-phone">
              <Input
                id="nc-phone"
                type="tel"
                value={form.phone}
                onChange={set("phone")}
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField label="Job title" htmlFor="nc-title">
            <Input
              id="nc-title"
              value={form.jobTitle}
              onChange={set("jobTitle")}
              className={inputClass}
            />
          </FormField>

          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <Checkbox
              checked={form.isPrimary}
              onCheckedChange={(v) => setForm((f) => ({ ...f, isPrimary: !!v }))}
            />
            Mark as primary contact
          </label>

          <Button
            type="submit"
            variant="default"
            disabled={busy || !form.fullName.trim()}
            className="w-full"
          >
            {busy ? "Adding…" : "Add contact"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}