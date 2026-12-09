"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { createTask, updateTask } from "../actions";
import type { TaskDetail } from "../queries";

const ring = "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";

export function TaskSheet({
  open,
  onOpenChange,
  orgId,
  task,
  defaultCompanyId,
  defaultDealId,
  companies,
  deals,
  teamMembers,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  orgId: string;
  task?: TaskDetail | null;
  defaultCompanyId?: string;
  defaultDealId?: string;
  companies: { id: string; name: string }[];
  deals: { id: string; title: string; company_name: string }[];
  teamMembers: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [dealId, setDealId] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(task?.title ?? "");
    setDueAt(task?.due_at ? task.due_at.slice(0, 16) : "");
    setCompanyId(task?.company_id ?? defaultCompanyId ?? "");
    setDealId(task?.deal_id ?? defaultDealId ?? "");
    setAssigneeId(task?.assignee_id ?? "");
    setError(null);
  }, [open, task, defaultCompanyId, defaultDealId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  function submit() {
    setError(null);
    start(async () => {
      const payload = {
        title,
        dueAt: dueAt || null,
        companyId: companyId || null,
        dealId: dealId || null,
        assigneeId: assigneeId || null,
      };
      const result = task
        ? await updateTask({ taskId: task.id, ...payload })
        : await createTask({ orgId, ...payload });
      if (result.error) { setError(result.error); return; }
      onOpenChange(false);
      router.refresh();
    });
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm md:items-center md:p-4" onClick={() => onOpenChange(false)}>
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-lg border border-border bg-background md:rounded-lg" onClick={(e) => e.stopPropagation()}>
        <div aria-hidden="true" className="h-0.5 shrink-0 bg-linear-to-r from-sun via-berry to-grape" />
        <div className="flex flex-col gap-4 overflow-y-auto p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-tight">{task ? "Edit task" : "New task"}</h2>
            <button onClick={() => onOpenChange(false)} aria-label="Close" className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </div>

          {error && <p className="text-xs text-danger">{error}</p>}

          <FormField label="Title" htmlFor="task-title">
            <Input id="task-title" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} className={`h-9 rounded-md ${ring}`} />
          </FormField>

          <FormField label="Due" htmlFor="task-due">
            <Input id="task-due" type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} className={`h-9 rounded-md ${ring}`} />
          </FormField>

          <div className="grid gap-3 md:grid-cols-2">
            <FormField label="Company" htmlFor="task-company">
              <select id="task-company" value={companyId} onChange={(e) => setCompanyId(e.target.value)} className={`h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none ${ring}`}>
                <option value="">— None —</option>
                {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Deal" htmlFor="task-deal">
              <select id="task-deal" value={dealId} onChange={(e) => setDealId(e.target.value)} className={`h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none ${ring}`}>
                <option value="">— None —</option>
                {deals.map((d) => <option key={d.id} value={d.id}>{d.title} ({d.company_name})</option>)}
              </select>
            </FormField>
          </div>

          <FormField label="Assignee" htmlFor="task-assignee">
            <select id="task-assignee" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className={`h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none ${ring}`}>
              <option value="">— Unassigned —</option>
              {teamMembers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </FormField>

          <Button onClick={submit} disabled={busy || !title.trim()} className="w-full">
            {busy ? "Saving…" : task ? "Save task" : "Create task"}
          </Button>
        </div>
      </div>
    </div>
  );
}