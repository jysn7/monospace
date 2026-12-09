"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField, inputClass } from "@/components/forms/form-field";
import { createCompany } from "../actions";

export function NewCompanySheet({
  open,
  onOpenChange,
  orgId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  orgId: string;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName("");
      setError(null);
    }
  }, [open]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !name.trim()) return;
    setError(null);
    start(async () => {
      const result = await createCompany({ orgId, name: name.trim() });
      if (result.error) { setError(result.error); return; }
      onOpenChange(false);
      router.refresh();
      if (result.companyId) router.push(`/admin/crm/companies/${result.companyId}`);
    });
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !busy && onOpenChange(v)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New company</DialogTitle>
          <DialogDescription>Add a company to your workspace. You can fill in the details afterwards.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-4">
          {error && (
            <p role="alert" className="text-xs text-danger">
              {error}
            </p>
          )}

          <FormField label="Name" htmlFor="company-name">
            <Input
              id="company-name"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Acme Testing Co"
              className={inputClass}
            />
          </FormField>

          <Button type="submit" variant="default" disabled={busy || !name.trim()} className="w-full">
            {busy ? "Creating…" : "Create company"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}