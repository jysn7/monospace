"use client";

import React, { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { createRolePreset, updateRolePreset } from "../actions";
import type { RolePresetRow } from "../queries";
import { ModuleAccess, type Level } from "./module-access";

const ring = "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";

export function PresetSheet({
  open,
  onOpenChange,
  orgId,
  preset,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  orgId: string;
  preset: RolePresetRow | null;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [role, setRole] = useState<"staff" | "admin" | "owner">("staff");
  const [access, setAccess] = useState<Record<string, Level>>({});
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(preset?.name ?? "");
      setRole(preset?.role ?? "staff");
      setAccess(preset?.access ?? {});
      setError(null);
    }
  }, [open, preset]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  function submit() {
    setError(null);
    start(async () => {
      const result = preset
        ? await updateRolePreset({ presetId: preset.id, orgId, name, role, access })
        : await createRolePreset({ orgId, name, role, access });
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
        aria-labelledby="preset-heading"
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-lg border border-border bg-background md:rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden="true" className="h-0.5 shrink-0 bg-linear-to-r from-sun via-berry to-grape" />

        <div className="flex flex-col gap-4 overflow-y-auto p-5">
          <div className="flex items-center justify-between">
            <h2 id="preset-heading" className="text-base font-semibold tracking-tight">
              {preset ? "Edit preset" : "New preset"}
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

          <FormField label="Name" htmlFor="preset-name">
            <Input
              id="preset-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Designer, PM, Sales"
              className={`h-9 rounded-md ${ring}`}
            />
          </FormField>

          <FormField label="Role" htmlFor="preset-role">
            <select
              id="preset-role"
              value={role}
              onChange={(e) => setRole(e.target.value as typeof role)}
              className={`h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none ${ring}`}
            >
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
              <option value="owner">Owner</option>
            </select>
          </FormField>

          <ModuleAccess access={access} onChange={(m, level) => setAccess((a) => ({ ...a, [m]: level }))} />

          <Button variant="default" onClick={submit} disabled={busy || !name.trim()} className="w-full">
            {busy ? "Saving…" : preset ? "Save preset" : "Create preset"}
          </Button>
        </div>
      </div>
    </div>
  );
}