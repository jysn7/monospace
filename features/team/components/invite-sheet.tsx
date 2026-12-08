"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { cn } from "@/lib/utils";
import { inviteStaff, inviteClient } from "../actions";
import type { RolePresetRow } from "../queries";

type Tab = "staff" | "client";

const MODULES = ["crm", "delivery", "billing", "cms", "settings", "team"] as const;
const COLUMNS = [MODULES.slice(0, 3), MODULES.slice(3)];
const LEVELS = ["none", "view", "edit", "manage"] as const;

const label = (v: string) =>
  v === "crm" || v === "cms" ? v.toUpperCase() : v.charAt(0).toUpperCase() + v.slice(1);

const ring = "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";
const inputStyle = cn("h-9 rounded-md", ring);
const selectStyle = cn("rounded-md border border-border bg-background outline-none", ring);

export function InviteSheet({
  open,
  onOpenChange,
  orgId,
  companies,
  presets,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  orgId: string;
  companies: { id: string; name: string }[];
  presets: RolePresetRow[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("staff");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"staff" | "admin" | "owner">("staff");
  const [jobTitle, setJobTitle] = useState("");
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");
  const [clientRole, setClientRole] = useState<"client_admin" | "client_user">("client_user");
  const [access, setAccess] = useState<Record<string, (typeof LEVELS)[number]>>({});
  const [presetId, setPresetId] = useState<string>("");
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  function reset() {
    setEmail(""); setRole("staff"); setJobTitle(""); setAccess({}); setPresetId("");
    setCompanyId(companies[0]?.id ?? ""); setClientRole("client_user"); setError(null);
  }

  function applyPreset(id: string) {
    setPresetId(id);
    if (!id) return;
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setRole(p.role);
    setAccess(p.access);
  }

  function submit() {
    setError(null);
    start(async () => {
      const result = tab === "staff"
        ? await inviteStaff({ orgId, email, role, jobTitle: jobTitle || undefined, access })
        : await inviteClient({ orgId, email, companyId, clientRole });

      if (result.error) { setError(result.error); return; }
      reset(); onOpenChange(false); router.refresh();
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
        aria-labelledby="invite-heading"
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-lg border border-border bg-background md:rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden="true" className="h-0.5 shrink-0 bg-linear-to-r from-sun via-berry to-grape" />

        <div className="overflow-y-auto p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="invite-heading" className="text-base font-semibold tracking-tight">Invite someone</h2>
            <button
              onClick={() => onOpenChange(false)}
              aria-label="Close"
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-4 flex gap-1 border-b border-border">
            {(["staff", "client"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "relative px-3 py-2 text-sm transition",
                  tab === t ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {label(t)}
                {tab === t && (
                  <span className="absolute inset-x-0 -bottom-px h-0.5 bg-linear-to-r from-sun via-berry to-grape" />
                )}
              </button>
            ))}
          </div>

          {error && <p className="mb-3 text-xs text-danger">{error}</p>}

          <div className="flex flex-col gap-4">
            <FormField label="Email" htmlFor="invite-email">
              <Input id="invite-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className={inputStyle} placeholder="name@company.com" />
            </FormField>

            {tab === "staff" ? (
              <>
                {presets.length > 0 && (
                  <FormField label="Apply preset (optional)" htmlFor="invite-preset">
                    <select
                      id="invite-preset"
                      value={presetId}
                      onChange={(e) => applyPreset(e.target.value)}
                      className={cn(selectStyle, "h-9 w-full px-2 text-sm")}
                    >
                      <option value="">— None —</option>
                      {presets.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.role})
                        </option>
                      ))}
                    </select>
                  </FormField>
                )}

                <FormField label="Role" htmlFor="invite-role">
                  <select id="invite-role" value={role} onChange={(e) => setRole(e.target.value as typeof role)}
                    className={cn(selectStyle, "h-9 w-full px-2 text-sm")}>
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                    <option value="owner">Owner</option>
                  </select>
                </FormField>
                <FormField label="Job title (optional)" htmlFor="invite-title">
                  <Input id="invite-title" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)}
                    className={inputStyle} placeholder="e.g. Designer" />
                </FormField>

                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-muted-foreground">Module access</span>
                  <div className="grid grid-cols-2 divide-x divide-border rounded-md border border-border bg-card">
                    {COLUMNS.map((column, i) => (
                      <div key={i} className="flex flex-col gap-2 p-3">
                        {column.map((m) => (
                          <label key={m} className="flex items-center justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-1.5 text-sm">
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "h-1.5 w-1.5 shrink-0 rounded-full",
                                  (access[m] ?? "none") === "none"
                                    ? "bg-border"
                                    : "bg-linear-to-br from-sun via-berry to-grape"
                                )}
                              />
                              <span className="truncate">{label(m)}</span>
                            </span>
                            <select
                              value={access[m] ?? "none"}
                              onChange={(e) =>
                                setAccess((a) => ({ ...a, [m]: e.target.value as (typeof LEVELS)[number] }))
                              }
                              className={cn(selectStyle, "h-8 px-1.5 text-xs")}
                            >
                              {LEVELS.map((l) => <option key={l} value={l}>{label(l)}</option>)}
                            </select>
                          </label>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <FormField label="Company" htmlFor="invite-company">
                  <select id="invite-company" value={companyId} onChange={(e) => setCompanyId(e.target.value)}
                    className={cn(selectStyle, "h-9 w-full px-2 text-sm")}>
                    {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </FormField>
                <FormField label="Client role" htmlFor="invite-client-role">
                  <select id="invite-client-role" value={clientRole}
                    onChange={(e) => setClientRole(e.target.value as typeof clientRole)}
                    className={cn(selectStyle, "h-9 w-full px-2 text-sm")}>
                    <option value="client_user">Client user</option>
                    <option value="client_admin">Client admin</option>
                  </select>
                </FormField>
              </>
            )}

            <Button variant="default" onClick={submit} className="w-full"
              disabled={busy || !email.trim() || (tab === "client" && !companyId)}>
              {busy ? "Sending…" : "Send invitation"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}