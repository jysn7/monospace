"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { useHasAccess } from "@/lib/auth/context-provider";
import { TaskSheet } from "./task-sheet";
import { fetchTask, deleteTask } from "../actions";
import { toggleTask } from "../actions";
import type { TaskRow, TaskDetail } from "../queries";

function formatDue(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays === -1) return "Yesterday";
  if (diffDays < -1) return `${-diffDays}d overdue`;
  if (diffDays < 7) return `In ${diffDays}d`;
  return d.toLocaleDateString("en-ZA", { day: "numeric", month: "short" });
}

export function TasksPageClient({
  orgId,
  all, mine, overdue,
  companies, deals, teamMembers,
}: {
  orgId: string;
  all: TaskRow[];
  mine: TaskRow[];
  overdue: TaskRow[];
  companies: { id: string; name: string }[];
  deals: { id: string; title: string; company_name: string }[];
  teamMembers: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [mode, setMode] = useState<"all" | "mine" | "overdue">("all");
  const [openTask, setOpenTask] = useState<TaskDetail | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const canEdit = useHasAccess("crm", "edit");

  const tasks = mode === "mine" ? mine : mode === "overdue" ? overdue : all;

  function openNew() {
    setOpenTask(null);
    setSheetOpen(true);
  }

  function openEdit(taskId: string) {
    start(async () => {
      const { task } = await fetchTask(taskId);
      if (task) { setOpenTask(task); setSheetOpen(true); }
    });
  }

  function toggle(id: string, done: boolean) {
    start(async () => {
      const { error } = await toggleTask({ taskId: id, done });
      if (error) { alert(error); return; }
      router.refresh();
    });
  }

  function remove(taskId: string) {
    if (!confirm("Delete this task?")) return;
    start(async () => {
      const { error } = await deleteTask({ taskId });
      if (error) { alert(error); return; }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="CRM"
        title="Tasks"
        description="Track follow-ups and to-dos."
        actions={canEdit && (
          <Button onClick={openNew} className="gap-1">
            <Plus className="h-3.5 w-3.5" /> New task
          </Button>
        )}
      />

      <div className="mb-3 flex gap-1">
        {(["all", "mine", "overdue"] as const).map((m) => (
          <button key={m} onClick={() => setMode(m)}
            className={`rounded-md px-2.5 py-1 text-xs transition ${mode === m ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted"}`}>
            {m === "mine" ? "My tasks" : m === "overdue" ? "Overdue" : "All"}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-1">
        {tasks.length === 0 && <p className="text-sm text-muted-foreground">
          {mode === "mine" ? "No tasks assigned to you." : mode === "overdue" ? "No overdue tasks." : "No tasks yet."}
        </p>}
        {tasks.map((t) => {
          const done = !!t.completed_at;
          return (
            <div key={t.id} className="flex items-center gap-3 rounded-md border border-border bg-background px-3 py-2 hover:bg-muted/30">
              <input type="checkbox" checked={done} onChange={() => toggle(t.id, !done)} disabled={busy || !canEdit} />
              <button onClick={() => openEdit(t.id)} className="flex-1 text-left text-sm">
                <span className={done ? "text-muted-foreground line-through" : ""}>{t.title}</span>
                {t.company_name && <span className="ml-2 text-xs text-muted-foreground">{t.company_name}</span>}
              </button>
              {t.due_at && <span className={`text-xs ${!done && new Date(t.due_at) < new Date() ? "text-danger" : "text-muted-foreground"}`}>{formatDue(t.due_at)}</span>}
              {canEdit && (
                <button onClick={() => remove(t.id)} disabled={busy} className="rounded-sm p-1 text-muted-foreground hover:bg-danger-soft hover:text-danger">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <TaskSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        orgId={orgId}
        task={openTask}
        companies={companies}
        deals={deals}
        teamMembers={teamMembers}
      />
    </div>
  );
}