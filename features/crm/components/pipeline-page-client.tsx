"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2, UserCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/data/confirm-dialog";
import { PageHeader } from "@/components/layout/page-header";
import { inputClass } from "@/components/forms/form-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useHasAccess } from "@/lib/auth/context-provider";
import { moveDeal, deleteDeal, assignDealToMe, fetchDeal } from "../actions";
import { NewDealSheet } from "./new-deal-sheet";
import { LostReasonSheet } from "./lost-reason-sheet";
import { DealDetailSheet } from "./deal-detail-sheet";
import type { DealRow, PipelineStage, LostReason, DealDetail } from "../queries";

// Classes are written out in full so Tailwind can see them.
// Cards use a tint of the stage color, so the text keeps the normal theme colors in light and dark mode.
const TONES = {
  berry: {
    card: "border-berry/40 bg-berry/20 hover:border-berry/70 hover:bg-berry/25",
    dot: "bg-berry",
    badge: "bg-berry text-white",
  },
  sun: {
    card: "border-sun/40 bg-sun/20 hover:border-sun/70 hover:bg-sun/25",
    dot: "bg-sun",
    badge: "bg-sun text-ink",
  },
  info: {
    card: "border-info/40 bg-info/20 hover:border-info/70 hover:bg-info/25",
    dot: "bg-info",
    badge: "bg-info text-info-foreground",
  },
  grape: {
    card: "border-grape/40 bg-grape/20 hover:border-grape/70 hover:bg-grape/25",
    dot: "bg-grape",
    badge: "bg-grape text-white",
  },
  coral: {
    card: "border-coral/40 bg-coral/20 hover:border-coral/70 hover:bg-coral/25",
    dot: "bg-coral",
    badge: "bg-coral text-white",
  },
  success: {
    card: "border-success/40 bg-success/20 hover:border-success/70 hover:bg-success/25",
    dot: "bg-success",
    badge: "bg-success text-success-foreground",
  },
  danger: {
    card: "border-danger/40 bg-danger/20 hover:border-danger/70 hover:bg-danger/25",
    dot: "bg-danger",
    badge: "bg-danger text-danger-foreground",
  },
} as const;

const CYCLE = ["berry", "sun", "info", "grape", "coral"] as const;

// Won and lost stages get fixed colors, the rest cycle through the palette.
function toneFor(stage: PipelineStage, index: number) {
  if (stage.is_won) return TONES.success;
  if (stage.is_lost) return TONES.danger;
  return TONES[CYCLE[index % CYCLE.length]];
}

type Status = "" | "open" | "won" | "lost";
const STATUS_LABEL: Record<string, string> = { all: "All status", open: "Open", won: "Won", lost: "Lost" };

const filterField = cn(inputClass, "h-8 text-xs");

export function PipelinePageClient({
  orgId,
  pipeline,
  deals,
  companies,
  lostReasons,
  teamMembers,
}: {
  orgId: string;
  pipeline: { pipeline_id: string; pipeline_name: string; stages: PipelineStage[] };
  deals: DealRow[];
  companies: { id: string; name: string }[];
  lostReasons: LostReason[];
  teamMembers: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [dragging, setDragging] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<string | null>(null);

  const [creating, setCreating] = useState(false);
  const [lostPrompt, setLostPrompt] = useState<{ dealId: string; stageId: string } | null>(null);
  const [deletingDeal, setDeletingDeal] = useState<DealRow | null>(null);
  const [openDealId, setOpenDealId] = useState<string | null>(null);
  const [openDeal, setOpenDeal] = useState<DealDetail | null>(null);

  const [filterOwner, setFilterOwner] = useState("");
  const [filterStatus, setFilterStatus] = useState<Status>("");
  const [filterSearch, setFilterSearch] = useState("");
  const [filterMinValue, setFilterMinValue] = useState("");

  const canEdit = useHasAccess("crm", "edit");
  const canManage = useHasAccess("crm", "manage");

  useEffect(() => {
    if (!openDealId) {
      setOpenDeal(null);
      return;
    }
    let cancelled = false;
    setOpenDeal(null);
    fetchDeal(openDealId)
      .then((res) => { if (!cancelled) setOpenDeal(res.deal); })
      .catch(() => {
        if (cancelled) return;
        setOpenDealId(null);
        setError("Couldn't load that deal. Please try again.");
      });
    return () => { cancelled = true; };
  }, [openDealId]);

  const min = Number(filterMinValue) * 100;
  const hasMin = filterMinValue !== "" && !Number.isNaN(min);
  const search = filterSearch.trim().toLowerCase();

  const visibleDeals = deals.filter((d) => {
    if (filterOwner && d.owner_user_id !== filterOwner) return false;
    if (filterStatus && d.status !== filterStatus) return false;
    if (search && !d.title.toLowerCase().includes(search) && !d.company_name.toLowerCase().includes(search)) {
      return false;
    }
    if (hasMin && d.value_once_off_cents < min && d.value_monthly_cents < min) return false;
    return true;
  });

  const byStage: Record<string, DealRow[]> = {};
  pipeline.stages.forEach((s) => { byStage[s.id] = []; });
  visibleDeals.forEach((d) => { (byStage[d.stage_id] ??= []).push(d); });

  const hasFilters = !!filterOwner || !!filterStatus || !!filterSearch || !!filterMinValue;
  const ownerLabel = teamMembers.find((m) => m.id === filterOwner)?.name ?? "All owners";

  function clearFilters() {
    setFilterOwner("");
    setFilterStatus("");
    setFilterSearch("");
    setFilterMinValue("");
  }

  function endDrag() {
    setDragging(null);
    setOverStage(null);
  }

  function onDrop(stageId: string) {
    const dealId = dragging;
    endDrag();
    if (!dealId || !canEdit) return;

    const deal = deals.find((d) => d.id === dealId);
    if (!deal || deal.stage_id === stageId) return;

    const stage = pipeline.stages.find((s) => s.id === stageId);
    if (stage?.is_lost) {
      setLostPrompt({ dealId, stageId });
      return;
    }

    setError(null);
    start(async () => {
      const { error } = await moveDeal({ dealId, stageId });
      if (error) { setError(error); return; }
      router.refresh();
    });
  }

  function assignToMe(dealId: string) {
    setError(null);
    start(async () => {
      const { error } = await assignDealToMe(dealId);
      if (error) { setError(error); return; }
      router.refresh();
    });
  }

  return (
    // Fills the viewport under the topbar. Adjust 6.5rem to match your topbar (3.5rem) plus the page padding.
    <div className="flex h-[calc(100dvh-6.5rem)] min-h-96 flex-col">
      <PageHeader
        eyebrow="CRM"
        title={pipeline.pipeline_name}
        description="Drag deals between stages."
        actions={
          canEdit ? (
            <Button onClick={() => setCreating(true)} className="gap-1">
              <Plus className="h-3.5 w-3.5" /> New deal
            </Button>
          ) : undefined
        }
      />

      {error && (
        <div
          role="alert"
          className="mb-3 flex items-center justify-between gap-3 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
        >
          {error}
          <button onClick={() => setError(null)} className="underline underline-offset-2">Dismiss</button>
        </div>
      )}

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-56">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filterSearch}
            onChange={(e) => setFilterSearch(e.target.value)}
            placeholder="Search deals or companies…"
            aria-label="Search deals"
            className={cn(filterField, "pl-8")}
          />
        </div>

        <Select value={filterOwner || "all"} onValueChange={(v) => setFilterOwner(!v || v === "all" ? "" : v)}>
          <SelectTrigger aria-label="Filter by owner" className="h-8 w-40 text-xs">
            <SelectValue>{ownerLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All owners</SelectItem>
            {teamMembers.map((m) => (
              <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filterStatus || "all"}
          onValueChange={(v) => setFilterStatus(!v || v === "all" ? "" : (v as Status))}
        >
          <SelectTrigger aria-label="Filter by status" className="h-8 w-32 text-xs">
            <SelectValue>{STATUS_LABEL[filterStatus || "all"]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {Object.entries(STATUS_LABEL).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          type="number"
          min={0}
          value={filterMinValue}
          onChange={(e) => setFilterMinValue(e.target.value)}
          placeholder="Min value (ZAR)"
          aria-label="Minimum value in rand"
          className={cn(filterField, "w-36")}
        />

        {hasFilters && (
          <>
            <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 gap-1 text-xs text-muted-foreground">
              <X className="h-3 w-3" /> Clear
            </Button>
            <span className="text-xs tabular-nums text-muted-foreground">
              {visibleDeals.length} of {deals.length}
            </span>
          </>
        )}
      </div>

      <div className="-mx-2 flex min-h-0 flex-1 gap-3 overflow-x-auto px-2 pb-2">
        {pipeline.stages.map((stage, i) => {
          const stageDeals = byStage[stage.id] ?? [];
          const isOver = overStage === stage.id && !!dragging;
          const tone = toneFor(stage, i);

          return (
            <div
              key={stage.id}
              onDragOver={(e) => {
                if (!canEdit || !dragging) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                if (overStage !== stage.id) setOverStage(stage.id);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOverStage(null);
              }}
              onDrop={(e) => { e.preventDefault(); onDrop(stage.id); }}
              className={cn(
                "flex h-full min-w-65 flex-1 flex-col gap-2 rounded-lg border bg-card p-2 transition-colors",
                isOver ? "border-primary bg-muted/60 ring-2 ring-primary/30" : "border-border"
              )}
            >
              <div className="flex shrink-0 items-center justify-between gap-2 px-1 py-1">
                <span className="flex min-w-0 items-center gap-2">
                  <span aria-hidden="true" className={cn("h-2 w-2 shrink-0 rounded-full", tone.dot)} />
                  <span className="truncate text-xs font-medium text-foreground">{stage.name}</span>
                </span>
                <span
                  className={cn(
                    "min-w-5 rounded-full px-1.5 text-center text-[11px] font-semibold tabular-nums",
                    tone.badge
                  )}
                >
                  {stageDeals.length}
                </span>
              </div>

              <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
                {stageDeals.length === 0 && (
                  <p className="rounded-md border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                    No deals
                  </p>
                )}

                {stageDeals.map((d) => (
                  <div
                    key={d.id}
                    role="button"
                    tabIndex={0}
                    draggable={canEdit}
                    onDragStart={(e) => {
                      if (!canEdit) return;
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", d.id); // required by Firefox
                      setDragging(d.id);
                    }}
                    onDragEnd={endDrag}
                    onClick={() => setOpenDealId(d.id)}
                    onKeyDown={(e) => {
                      if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                        e.preventDefault();
                        setOpenDealId(d.id);
                      }
                    }}
                    className={cn(
                      "shrink-0 rounded-md border p-3 shadow-xs outline-none transition",
                      "focus-visible:ring-2 focus-visible:ring-primary/50",
                      tone.card,
                      canEdit ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
                      dragging === d.id && "opacity-40"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium text-foreground">{d.title}</span>
                        <span className="truncate text-xs text-foreground/70">{d.company_name}</span>
                      </div>
                      {canManage && (
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeletingDeal(d); }}
                          disabled={pending}
                          aria-label={`Delete ${d.title}`}
                          className="shrink-0 rounded-md p-1 text-foreground/60 transition hover:bg-background/70 hover:text-danger disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {(d.value_once_off_cents > 0 || d.value_monthly_cents > 0) && (
                      <dl className="mt-2 flex flex-col gap-0.5 text-xs">
                        {d.value_once_off_cents > 0 && (
                          <div className="flex justify-between gap-2">
                            <dt className="text-foreground/70">Once-off</dt>
                            <dd className="tabular-nums text-foreground">
                              {formatCents(d.value_once_off_cents, d.currency)}
                            </dd>
                          </div>
                        )}
                        {d.value_monthly_cents > 0 && (
                          <div className="flex justify-between gap-2">
                            <dt className="text-foreground/70">Monthly</dt>
                            <dd className="tabular-nums text-foreground">
                              {formatCents(d.value_monthly_cents, d.currency)}
                            </dd>
                          </div>
                        )}
                      </dl>
                    )}

                    {canEdit && !d.owner_user_id && (
                      <button
                        onClick={(e) => { e.stopPropagation(); assignToMe(d.id); }}
                        disabled={pending}
                        className="mt-2 inline-flex items-center gap-1 rounded-md border border-border bg-background/80 px-1.5 py-0.5 text-[11px] text-foreground/70 transition hover:bg-background hover:text-foreground disabled:opacity-50"
                      >
                        <UserCheck className="h-3 w-3" /> Assign to me
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <NewDealSheet open={creating} onOpenChange={setCreating} orgId={orgId} companies={companies} />

      {lostPrompt && (
        <LostReasonSheet
          open={!!lostPrompt}
          onOpenChange={(v) => !v && setLostPrompt(null)}
          dealId={lostPrompt.dealId}
          stageId={lostPrompt.stageId}
          reasons={lostReasons}
        />
      )}

      <DealDetailSheet
        open={!!openDealId}
        onOpenChange={(v) => !v && setOpenDealId(null)}
        deal={openDeal}
      />

      <ConfirmDialog
        open={!!deletingDeal}
        onOpenChange={(o) => !o && setDeletingDeal(null)}
        destructive
        title="Delete deal?"
        description={
          <>
            <span className="font-medium text-foreground">{deletingDeal?.title}</span> will be removed from the
            pipeline.
          </>
        }
        confirmLabel="Delete"
        onConfirm={async () => {
          const { error } = await deleteDeal({ dealId: deletingDeal!.id });
          if (error) return { error };
          router.refresh();
        }}
      />
    </div>
  );
}

function formatCents(cents: number, currency: string) {
  return new Intl.NumberFormat("en-ZA", { style: "currency", currency }).format(cents / 100);
}