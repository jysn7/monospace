"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, GripVertical, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/data/confirm-dialog";
import { PageHeader } from "@/components/layout/page-header";
import { Panel } from "@/components/data/panel";
import { StatusBadge } from "@/components/data/status-badge";
import { inputClass } from "@/components/forms/form-field";
import { cn } from "@/lib/utils";
import {
  createLeadSource, deleteLeadSource, updateLeadSource,
  createLostReason, deleteLostReason, updateLostReason,
  createPipelineStage, deletePipelineStage, updatePipelineStage, reorderPipelineStages,
} from "../actions";
import type { LeadSource, LostReason, PipelineStage } from "../queries";

type Result = { error: string | null };
type Pending = { kind: string; name: string; run: () => Promise<Result> };

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function CrmSettingsClient({
  orgId,
  sources,
  lostReasons,
  pipeline,
}: {
  orgId: string;
  sources: LeadSource[];
  lostReasons: LostReason[];
  pipeline: { pipeline_id: string; pipeline_name: string; stages: PipelineStage[] } | null;
}) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [deleting, setDeleting] = useState<Pending | null>(null);

  const [src, setSrc] = useState("");
  const [lr, setLr] = useState("");
  const [stg, setStg] = useState("");

  function add(fn: () => Promise<Result>, reset: () => void, successMsg: string) {
    start(async () => {
      const { error } = await fn();
      if (error) {
        toast.add({ title: error, type: "error" });
        return;
      }
      toast.add({ title: successMsg, type: "success" });
      reset();
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="CRM · Settings"
        title="CRM settings"
        description="Manage lead sources, lost reasons, and pipeline stages."
      />

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Panel title="Lead sources" description={count(sources.length, "source", "sources")}>
          <div className="flex flex-col gap-3">
            <AddRow
              label="Add lead source"
              value={src}
              onChange={setSrc}
              busy={busy}
              onAdd={() =>
                add(
                  () => createLeadSource({ orgId, name: src.trim() }),
                  () => setSrc(""),
                  "Lead source added"
                )
              }
            />
            <List empty="No lead sources yet.">
              {sources.map((s) => (
                <EditableRow
                  key={s.id}
                  label={s.name}
                  busy={busy}
                  onRename={async (newName) => {
                    const { error } = await updateLeadSource({ sourceId: s.id, name: newName });
                    if (error) {
                      toast.add({ title: error, type: "error" });
                      return false;
                    }
                    toast.add({ title: "Lead source updated", type: "success" });
                    router.refresh();
                    return true;
                  }}
                  onDelete={() =>
                    setDeleting({ kind: "lead source", name: s.name, run: () => deleteLeadSource(s.id) })
                  }
                />
              ))}
            </List>
          </div>
        </Panel>

        <Panel title="Lost reasons" description={count(lostReasons.length, "reason", "reasons")}>
          <div className="flex flex-col gap-3">
            <AddRow
              label="Add lost reason"
              value={lr}
              onChange={setLr}
              busy={busy}
              onAdd={() =>
                add(
                  () => createLostReason({ orgId, name: lr.trim() }),
                  () => setLr(""),
                  "Lost reason added"
                )
              }
            />
            <List empty="No lost reasons yet.">
              {lostReasons.map((r) => (
                <EditableRow
                  key={r.id}
                  label={r.name}
                  busy={busy}
                  onRename={async (newName) => {
                    const { error } = await updateLostReason({ reasonId: r.id, name: newName });
                    if (error) {
                      toast.add({ title: error, type: "error" });
                      return false;
                    }
                    toast.add({ title: "Lost reason updated", type: "success" });
                    router.refresh();
                    return true;
                  }}
                  onDelete={() =>
                    setDeleting({ kind: "lost reason", name: r.name, run: () => deleteLostReason(r.id) })
                  }
                />
              ))}
            </List>
          </div>
        </Panel>

        <Panel title="Pipeline stages" description={pipeline ? pipeline.pipeline_name : undefined}>
          {pipeline ? (
            <PipelineStagesSection
              pipeline={pipeline}
              busy={busy}
              onAdd={(name) =>
                add(
                  () => createPipelineStage({ pipelineId: pipeline.pipeline_id, name, probability: 0 }),
                  () => setStg(""),
                  "Stage added"
                )
              }
              stg={stg}
              setStg={setStg}
              onDelete={(stage) =>
                setDeleting({ kind: "stage", name: stage.name, run: () => deletePipelineStage(stage.id) })
              }
            />
          ) : (
            <p className="py-4 text-center text-sm text-muted-foreground">No pipeline set up yet.</p>
          )}
        </Panel>
      </div>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        destructive
        title={`Delete ${deleting?.kind ?? "item"}?`}
        description={
          <>
            <span className="font-medium text-foreground">{deleting?.name}</span> will be removed. Existing
            records that use it keep their history.
          </>
        }
        confirmLabel="Delete"
        onConfirm={async () => {
          const { error } = await deleting!.run();
          if (error) {
            toast.add({ title: error, type: "error" });
            return { error };
          }
          const label = deleting!.kind.charAt(0).toUpperCase() + deleting!.kind.slice(1);
          toast.add({ title: `${label} deleted`, type: "success" });
          router.refresh();
        }}
      />
    </div>
  );
}

// ---------- Pipeline stages (with reorder + probability) ----------

function PipelineStagesSection({
  pipeline,
  busy,
  stg,
  setStg,
  onAdd,
  onDelete,
}: {
  pipeline: { pipeline_id: string; pipeline_name: string; stages: PipelineStage[] };
  busy: boolean;
  stg: string;
  setStg: (v: string) => void;
  onAdd: (name: string) => void;
  onDelete: (stage: PipelineStage) => void;
}) {
  const router = useRouter();
  const [dragging, setDragging] = useState<string | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  const stages = pipeline.stages;
  const wonLostStart = stages.findIndex((s) => s.is_won || s.is_lost);

  function onDrop(targetIdx: number) {
    const sourceId = dragging;
    setDragging(null);
    setOverIdx(null);
    if (!sourceId) return;

    const sourceIdx = stages.findIndex((s) => s.id === sourceId);
    if (sourceIdx === -1 || sourceIdx === targetIdx) return;

    // Won/lost stages stay pinned at the end
    if (wonLostStart !== -1) {
      if (targetIdx >= wonLostStart && sourceIdx < wonLostStart) return;
      if (targetIdx < wonLostStart && sourceIdx >= wonLostStart) return;
    }

    const next = [...stages];
    const [moved] = next.splice(sourceIdx, 1);
    next.splice(targetIdx, 0, moved);

    (async () => {
      const { error } = await reorderPipelineStages({
        pipelineId: pipeline.pipeline_id,
        stageIds: next.map((s) => s.id),
      });
      if (error) {
        toast.add({ title: error, type: "error" });
        return;
      }
      toast.add({ title: "Stages reordered", type: "success" });
      router.refresh();
    })();
  }

  return (
    <div className="flex flex-col gap-3">
      <AddRow
        label="Add pipeline stage"
        value={stg}
        onChange={setStg}
        busy={busy}
        onAdd={() => onAdd(stg.trim())}
      />

      {stages.length === 0 ? (
        <p className="rounded-md border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
          No stages yet.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-md border border-border bg-background">
          {stages.map((s, idx) => {
            const locked = s.is_won || s.is_lost;
            const isDragging = dragging === s.id;
            const isOver = overIdx === idx && !!dragging && !isDragging;

            return (
              <li
                key={s.id}
                draggable={!locked && !busy}
                onDragStart={(e) => {
                  if (locked) { e.preventDefault(); return; }
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", s.id);
                  setDragging(s.id);
                }}
                onDragEnd={() => { setDragging(null); setOverIdx(null); }}
                onDragOver={(e) => {
                  if (locked || !dragging) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (overIdx !== idx) setOverIdx(idx);
                }}
                onDragLeave={() => { if (overIdx === idx) setOverIdx(null); }}
                onDrop={(e) => { e.preventDefault(); onDrop(idx); }}
                className={cn(
                  "flex items-center justify-between gap-2 px-3 py-2 text-sm transition-colors",
                  !locked && !busy && "cursor-grab active:cursor-grabbing",
                  isDragging && "opacity-40",
                  isOver && "bg-muted/60 ring-1 ring-inset ring-primary/30"
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <GripVertical
                    className={cn(
                      "h-3.5 w-3.5 shrink-0",
                      locked ? "text-muted-foreground/30" : "text-muted-foreground"
                    )}
                  />
                  <span className="truncate">{s.name}</span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {locked ? (
                    s.is_won ? <StatusBadge status="won" /> : <StatusBadge status="lost" />
                  ) : (
                    <ProbabilityEditor
                      stageId={s.id}
                      name={s.name}
                      current={s.probability_pct}
                      busy={busy}
                    />
                  )}
                  {!locked && (
                    <button
                      onClick={() => onDelete(s)}
                      disabled={busy}
                      aria-label={`Delete ${s.name}`}
                      className="rounded-md p-1 text-muted-foreground transition hover:bg-danger-soft hover:text-danger disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function ProbabilityEditor({
  stageId,
  name,
  current,
  busy,
}: {
  stageId: string;
  name: string;
  current: number;
  busy: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(current));
  const [saving, startSave] = useTransition();

  function save() {
    const n = parseInt(value, 10);
    if (Number.isNaN(n) || n < 0 || n > 100) {
      toast.add({ title: "Probability must be 0–100", type: "error" });
      return;
    }
    if (n === current) { setEditing(false); return; }
    startSave(async () => {
      const { error } = await updatePipelineStage({ stageId, name, probability: n });
      if (error) {
        toast.add({ title: error, type: "error" });
        return;
      }
      toast.add({ title: "Probability updated", type: "success" });
      setEditing(false);
      router.refresh();
    });
  }

  if (editing) {
    return (
      <div className="flex items-center gap-1">
        <Input
          type="number"
          min="0"
          max="100"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") { setEditing(false); setValue(String(current)); }
          }}
          className="h-7 w-16 text-right text-xs"
          autoFocus
        />
        <Button size="icon-sm" variant="ghost" onClick={save} disabled={saving} aria-label="Save">
          <Check className="h-3 w-3" />
        </Button>
      </div>
    );
  }

  return (
    <button
      onClick={() => { setValue(String(current)); setEditing(true); }}
      disabled={busy}
      aria-label={`Edit probability for ${name}`}
      className="rounded-md px-1.5 py-0.5 text-xs tabular-nums text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
    >
      {current}%
    </button>
  );
}

// ---------- Shared ----------

function AddRow({
  label,
  value,
  onChange,
  onAdd,
  busy,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onAdd: () => void;
  busy: boolean;
}) {
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !value.trim()) return;
    onAdd();
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Add…"
        aria-label={label}
        className={inputClass}
      />
      <Button type="submit" size="sm" disabled={busy || !value.trim()} aria-label={label} className="h-9 px-3">
        <Plus className="h-3.5 w-3.5" />
      </Button>
    </form>
  );
}

function List({ children, empty }: { children: React.ReactNode; empty: string }) {
  const items = React.Children.toArray(children);
  if (items.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
        {empty}
      </p>
    );
  }
  return <div className="flex flex-col divide-y divide-border rounded-md border border-border bg-background">{items}</div>;
}

function EditableRow({
  label,
  busy,
  onRename,
  onDelete,
}: {
  label: string;
  busy: boolean;
  onRename: (newName: string) => Promise<boolean>;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(label);
  const [saving, startSave] = useTransition();

  function save() {
    const trimmed = value.trim();
    if (!trimmed || trimmed === label) {
      setEditing(false);
      setValue(label);
      return;
    }
    startSave(async () => {
      const ok = await onRename(trimmed);
      if (ok) setEditing(false);
    });
  }

  if (editing) {
    return (
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 text-sm">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") { setEditing(false); setValue(label); }
          }}
          className="h-7 flex-1 text-sm"
          autoFocus
        />
        <Button size="icon-sm" variant="ghost" onClick={save} disabled={saving} aria-label="Save">
          <Check className="h-3.5 w-3.5" />
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={() => { setEditing(false); setValue(label); }}
          disabled={saving}
          aria-label="Cancel"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <div className="flex shrink-0 items-center gap-2">
        <button
          onClick={() => setEditing(true)}
          disabled={busy}
          aria-label={`Rename ${label}`}
          className="rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={onDelete}
          disabled={busy}
          aria-label={`Delete ${label}`}
          className="rounded-md p-1 text-muted-foreground transition hover:bg-danger-soft hover:text-danger disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}