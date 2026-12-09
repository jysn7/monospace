"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2, UserCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/data/confirm-dialog";
import { MiniTable } from "@/components/data/mini-table";
import { Section } from "@/components/data/section";
import { StatCard } from "@/components/data/stat-card";
import { StatusBadge } from "@/components/data/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { useHasAccess } from "@/lib/auth/context-provider";
import { initials } from "@/lib/format";
import { createActivity, deleteContact, deleteCompany, assignCompanyToMe } from "../actions";
import { NewContactSheet } from "./new-contact-sheet";
import { EditContactSheet } from "./edit-contact-sheet";
import { EditCompanySheet } from "./edit-company-sheet";
import { NewDealSheet } from "./new-deal-sheet";
import type {
  CompanyDetail, ContactRow, ActivityRow, LeadSource, CompanyDealRow,
} from "../queries";

const ACTIVITY_TYPES = ["note", "call", "email", "whatsapp", "meeting", "audit_sent"] as const;
type ActivityType = (typeof ACTIVITY_TYPES)[number];

const pretty = (v: string) => v.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

function formatCents(cents: number, currency: string) {
  return new Intl.NumberFormat("en-ZA", { style: "currency", currency, maximumFractionDigits: 0 }).format(cents / 100);
}

const formatWhen = (iso: string) =>
  new Date(iso).toLocaleDateString("en-ZA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function CompanyDetailClient({
  orgId,
  company,
  contacts,
  activities,
  sources,
  teamMembers,
  deals,
}: {
  orgId: string;
  company: CompanyDetail;
  contacts: ContactRow[];
  activities: ActivityRow[];
  sources: LeadSource[];
  teamMembers: { id: string; name: string }[];
  deals: CompanyDealRow[];
}) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const canEdit = useHasAccess("crm", "edit");
  const canManage = useHasAccess("crm", "manage");

  const [editing, setEditing] = useState(false);
  const [creatingContact, setCreatingContact] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactRow | null>(null);
  const [deletingContact, setDeletingContact] = useState<ContactRow | null>(null);
  const [deletingCompany, setDeletingCompany] = useState(false);
  const [creatingDeal, setCreatingDeal] = useState(false);

  const [activityType, setActivityType] = useState<ActivityType>("note");
  const [activityBody, setActivityBody] = useState("");

  // Summary numbers. Lost deals are left out of the values.
  const live = deals.filter((d) => d.status !== "lost");
  const currency = deals[0]?.currency ?? "ZAR";
  const onceOff = live.reduce((sum, d) => sum + d.value_once_off_cents, 0);
  const monthly = live.reduce((sum, d) => sum + d.value_monthly_cents, 0);

  function postActivity(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !activityBody.trim()) return;
    setError(null);
    start(async () => {
      const { error } = await createActivity({
        companyId: company.id,
        type: activityType,
        body: activityBody.trim(),
      });
      if (error) { setError(error); return; }
      setActivityBody("");
      router.refresh();
    });
  }

  function handleAssignToMe() {
    setError(null);
    start(async () => {
      const { error } = await assignCompanyToMe(company.id);
      if (error) { setError(error); return; }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="CRM · Company"
        title={company.name}
        description={[company.industry, company.city].filter(Boolean).join(" · ") || "Company details"}
        actions={
          canEdit ? (
            <>
              <Button variant="outline" onClick={handleAssignToMe} disabled={busy} className="gap-1">
                <UserCheck className="h-3.5 w-3.5" /> Assign to me
              </Button>
              <Button variant="secondary" onClick={() => setEditing(true)}>
                Edit
              </Button>
              {canManage && (
                <Button variant="danger" onClick={() => setDeletingCompany(true)} disabled={busy} className="gap-1">
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              )}
            </>
          ) : undefined
        }
      />

      {error && (
        <Alert role="alert" className="mb-4 flex items-center justify-between gap-3 rounded-md border border-danger/30 bg-danger-soft">
          <AlertDescription className="text-xs text-danger">{error}</AlertDescription>
          <Button variant="ghost" size="sm" onClick={() => setError(null)} className="h-6 px-2 text-xs text-danger">
            Dismiss
          </Button>
        </Alert>
      )}

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={0}
          label="Deals"
          value={live.length}
          hint={deals.length === live.length ? "None lost" : `${deals.length} including lost`}
        />
        <StatCard icon={5} label="Once-off value" value={formatCents(onceOff, currency)} hint="Excludes lost deals" />
        <StatCard icon={6} label="Monthly value" value={formatCents(monthly, currency)} hint="Per month" />
        <StatCard
          icon={7}
          label="Contacts"
          value={contacts.length}
          hint={contacts.find((c) => c.is_primary)?.full_name ?? "No primary contact"}
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Sidebar: first on mobile, right-hand column on large screens */}
        <aside className="flex min-w-0 flex-col gap-6 lg:order-2">
          <Section title="Details">
            <dl className="divide-y divide-border">
              <Row label="Stage"><StatusBadge status={company.lifecycle_stage} /></Row>
              <Row label="Owner">{company.owner_name}</Row>
              <Row label="Source">{company.source_name}</Row>
              <Row label="Industry">{company.industry}</Row>
              <Row label="City">{company.city}</Row>
              <Row label="Website">
                {company.website && (
                  <a
                    href={company.website.startsWith("http") ? company.website : `https://${company.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-border underline-offset-4 transition hover:decoration-foreground"
                  >
                    {company.website}
                  </a>
                )}
              </Row>
              {company.notes && (
                <div className="flex flex-col gap-1 py-2.5">
                  <dt className="text-xs text-muted-foreground">Notes</dt>
                  <dd className="whitespace-pre-wrap break-words text-sm">{company.notes}</dd>
                </div>
              )}
            </dl>
          </Section>

          <Section title="Activity" count={activities.length}>
            {canEdit && (
              <>
                <form onSubmit={postActivity} className="flex flex-col gap-2">
                  <Select
                    value={activityType}
                    onValueChange={(v) => v && setActivityType(v as ActivityType)}
                    disabled={busy}
                  >
                    <SelectTrigger aria-label="Activity type" className="h-9 w-full text-sm">
                      <SelectValue>{pretty(activityType)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {ACTIVITY_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{pretty(t)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Textarea
                    aria-label="Activity details"
                    value={activityBody}
                    onChange={(e) => setActivityBody(e.target.value)}
                    placeholder="What happened?"
                    rows={3}
                    className="rounded-md text-sm focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50"
                  />
                  <Button type="submit" size="sm" disabled={busy || !activityBody.trim()}>
                    {busy ? "Posting…" : "Post"}
                  </Button>
                </form>
                <Separator className="my-4" />
              </>
            )}

            {activities.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">No activity yet.</p>
            ) : (
              <ScrollArea className={activities.length > 4 ? "h-96" : undefined}>
                <ol className="flex flex-col divide-y divide-border pr-3">
                  {activities.map((a) => (
                    <li key={a.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                      <Avatar className="mt-0.5 h-7 w-7 shrink-0 rounded-sm after:rounded-sm">
                        <AvatarFallback className="rounded-sm bg-muted text-[10px] font-medium text-muted-foreground">
                          {a.user_name ? initials(a.user_name) : "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="truncate text-sm font-medium">{a.user_name ?? "Unknown"}</span>
                            <StatusBadge status={a.type} />
                          </span>
                          <time dateTime={a.occurred_at} className="shrink-0 text-xs text-muted-foreground">
                            {formatWhen(a.occurred_at)}
                          </time>
                        </div>
                        <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{a.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </ScrollArea>
            )}
          </Section>
        </aside>

        <div className="flex min-w-0 flex-col gap-6 lg:order-1 lg:col-span-2">
          <Section
            title="Deals"
            count={deals.length}
            actions={
              canEdit ? (
                <Button variant="secondary" size="sm" onClick={() => setCreatingDeal(true)} className="gap-1">
                  <Plus className="h-3.5 w-3.5" /> New deal
                </Button>
              ) : undefined
            }
          >
            <MiniTable
              rows={deals}
              getKey={(d) => d.id}
              empty="No deals yet."
              columns={[
                {
                  key: "title",
                  header: "Title",
                  render: (d) => (
                    <Link href="/admin/crm/pipeline" className="font-medium text-foreground hover:underline">
                      {d.title}
                    </Link>
                  ),
                },
                { key: "stage", header: "Stage", render: (d) => d.stage_name },
                { key: "status", header: "Status", render: (d) => <StatusBadge status={d.status} /> },
                {
                  key: "value",
                  header: "Value",
                  align: "right" as const,
                  render: (d) =>
                    d.value_once_off_cents > 0 || d.value_monthly_cents > 0 ? (
                      <div className="flex flex-col items-end">
                        {d.value_once_off_cents > 0 && (
                          <span className="tabular-nums text-foreground">
                            {formatCents(d.value_once_off_cents, d.currency)}
                          </span>
                        )}
                        {d.value_monthly_cents > 0 && (
                          <span className="text-xs tabular-nums text-muted-foreground">
                            {formatCents(d.value_monthly_cents, d.currency)}/mo
                          </span>
                        )}
                      </div>
                    ) : (
                      "—"
                    ),
                },
              ]}
            />
          </Section>

          <Section
            title="Contacts"
            count={contacts.length}
            actions={
              canEdit ? (
                <Button variant="secondary" size="sm" onClick={() => setCreatingContact(true)} className="gap-1">
                  <Plus className="h-3.5 w-3.5" /> Add contact
                </Button>
              ) : undefined
            }
          >
            <MiniTable
              rows={contacts}
              getKey={(c) => c.id}
              empty="No contacts yet."
              columns={[
                {
                  key: "name",
                  header: "Name",
                  render: (c) => (
                    <span className="flex items-center gap-2 text-foreground">
                      {c.full_name}
                      {c.is_primary && <StatusBadge status="primary" />}
                    </span>
                  ),
                },
                { key: "email", header: "Email", render: (c) => c.email ?? "—" },
                { key: "phone", header: "Phone", render: (c) => c.phone ?? "—" },
                { key: "title", header: "Title", render: (c) => c.job_title ?? "—" },
                ...(canEdit
                  ? [
                      {
                        key: "actions",
                        header: "",
                        align: "right" as const,
                        render: (c: ContactRow) => (
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingContact(c)}
                              disabled={busy}
                              className="h-7 px-2 text-xs"
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="icon-sm"
                              onClick={() => setDeletingContact(c)}
                              disabled={busy}
                              aria-label={`Delete ${c.full_name}`}
                              className="text-danger hover:bg-danger-soft hover:text-danger"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ),
                      },
                    ]
                  : []),
              ]}
            />
          </Section>
        </div>
      </div>

      <EditCompanySheet
        open={editing}
        onOpenChange={setEditing}
        company={company}
        sources={sources}
        teamMembers={teamMembers}
      />

      <NewContactSheet open={creatingContact} onOpenChange={setCreatingContact} companyId={company.id} />

      <EditContactSheet
        open={!!editingContact}
        onOpenChange={(v) => !v && setEditingContact(null)}
        contact={editingContact}
      />

      <NewDealSheet
        open={creatingDeal}
        onOpenChange={setCreatingDeal}
        orgId={orgId}
        companies={[{ id: company.id, name: company.name }]}
        defaultCompanyId={company.id}
      />

      <ConfirmDialog
        open={!!deletingContact}
        onOpenChange={(o) => !o && setDeletingContact(null)}
        destructive
        title="Delete contact?"
        description={
          <>
            <span className="font-medium text-foreground">{deletingContact?.full_name}</span> will be removed from{" "}
            {company.name}.
          </>
        }
        confirmLabel="Delete"
        onConfirm={async () => {
          const { error } = await deleteContact({ contactId: deletingContact!.id });
          if (error) return { error };
          router.refresh();
        }}
      />

      <ConfirmDialog
        open={deletingCompany}
        onOpenChange={setDeletingCompany}
        destructive
        title="Delete company?"
        description={
          <>
            <span className="font-medium text-foreground">{company.name}</span> will be soft-deleted and removed
            from your companies list.
          </>
        }
        confirmLabel="Delete"
        onConfirm={async () => {
          const { error } = await deleteCompany({ companyId: company.id });
          if (error) return { error };
          router.push("/admin/crm/companies");
        }}
      />
    </div>
  );
}

function Row({ label, children }: { label: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-right text-sm">{children || "—"}</dd>
    </div>
  );
}