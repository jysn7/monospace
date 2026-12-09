"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { CheckCircle2, Mail, ShieldX } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/data/status-badge";
import { useHasAccess } from "@/lib/auth/context-provider";
import { markSubmissionSpam, convertSubmission } from "../actions";
import type { SubmissionRow } from "../queries";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-ZA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function guessCompanyName(payload: Record<string, unknown>): string {
  const candidates = ["company", "company_name", "business", "business_name", "organisation", "organization"];
  for (const key of candidates) {
    const v = payload[key];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

export function InboxPageClient({
  submissions,
  total,
  page,
  pageSize,
  formKeys,
  filters,
}: {
  submissions: SubmissionRow[];
  total: number;
  page: number;
  pageSize: number;
  formKeys: string[];
  filters: { form: string; status: string };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [busy, start] = useTransition();
  const canEdit = useHasAccess("crm", "edit");

  const [converting, setConverting] = useState<SubmissionRow | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [spamming, setSpamming] = useState<SubmissionRow | null>(null);

  const totalPages = Math.max(Math.ceil(total / pageSize), 1);

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value); else next.delete(key);
    if (key !== "page") next.delete("page");
    router.push(`${pathname}?${next.toString()}`);
  }

  function openConvert(s: SubmissionRow) {
    setConverting(s);
    setCompanyName(guessCompanyName(s.payload));
  }

  function doConvert() {
    if (!converting || !companyName.trim()) return;
    start(async () => {
      const { error, companyId } = await convertSubmission(converting.id, companyName.trim());
      if (error) {
        toast.add({ title: error, type: "error" });
        return;
      }
      toast.add({
        title: "Converted to company",
        description: "Opening the new company record.",
        type: "success",
        actionProps: companyId
          ? {
              children: "View",
              onClick: () => router.push(`/admin/crm/companies/${companyId}`),
            }
          : undefined,
      });
      setConverting(null);
      router.refresh();
    });
  }

  function doSpam() {
    if (!spamming) return;
    start(async () => {
      const { error } = await markSubmissionSpam(spamming.id);
      if (error) {
        toast.add({ title: error, type: "error" });
        return;
      }
      toast.add({ title: "Marked as spam", type: "success" });
      setSpamming(null);
      router.refresh();
    });
  }

  const statusLabel =
    filters.status === "new" ? "new" : filters.status === "converted" ? "converted" : filters.status === "spam" ? "spam" : "all";

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="CRM"
        title="Inbox"
        description={
          total > 0
            ? `${total} ${statusLabel} submission${total === 1 ? "" : "s"}`
            : "Form submissions from your public site."
        }
      />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Select
          value={filters.status || "new"}
          onValueChange={(v) => setParam("status", v === "all" ? null : v)}
        >
          <SelectTrigger className="h-8 w-40 text-xs">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="converted">Converted</SelectItem>
            <SelectItem value="spam">Spam</SelectItem>
            <SelectItem value="all">All</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.form || "all"}
          onValueChange={(v) => setParam("form", v === "all" ? null : v)}
        >
          <SelectTrigger className="h-8 w-48 text-xs">
            <SelectValue placeholder="All forms" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All forms</SelectItem>
            {formKeys.map((k) => (
              <SelectItem key={k} value={k}>{k}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        {submissions.length === 0 && (
          <div className="rounded-md border border-dashed border-border px-6 py-12 text-center">
            <Mail className="mx-auto mb-2 h-6 w-6 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {filters.form || filters.status !== "new"
                ? "No matches."
                : "No submissions yet."}
            </p>
          </div>
        )}

        {submissions.map((s) => (
          <div key={s.id} className="rounded-md border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {s.form_key}
                </span>
                <StatusBadge status={s.status} />
              </div>
              <time dateTime={s.created_at} className="text-xs text-muted-foreground">
                {formatDate(s.created_at)}
              </time>
            </div>

            <pre className="mt-3 max-h-40 overflow-x-auto rounded-sm bg-muted/30 p-2 text-xs">
              {JSON.stringify(s.payload, null, 2)}
            </pre>

            {s.status === "new" && canEdit && (
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => openConvert(s)} disabled={busy} className="gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Convert to company
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSpamming(s)}
                  disabled={busy}
                  className="gap-1 text-muted-foreground"
                >
                  <ShieldX className="h-3.5 w-3.5" /> Mark spam
                </Button>
              </div>
            )}

            {s.converted_company_id && (
              <p className="mt-3 text-xs">
                <Link href={`/admin/crm/companies/${s.converted_company_id}`} className="text-success hover:underline">
                  Converted → view company
                </Link>
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {total === 0 ? "0 submissions" : `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} of ${total}`}
        </span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setParam("page", String(page - 1))} className="h-7 text-xs">
            Prev
          </Button>
          <span>Page {page} of {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setParam("page", String(page + 1))} className="h-7 text-xs">
            Next
          </Button>
        </div>
      </div>

      {/* Convert dialog */}
      <Dialog open={!!converting} onOpenChange={(o) => !o && setConverting(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Convert submission</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <p className="text-xs text-muted-foreground">
              This will create a new company and mark the submission as converted.
            </p>
            <div>
              <label htmlFor="conv-name" className="text-xs text-muted-foreground">Company name</label>
              <Input
                id="conv-name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company name"
                className="mt-1 h-9"
                autoFocus
                onKeyDown={(e) => { if (e.key === "Enter" && companyName.trim()) doConvert(); }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConverting(null)} disabled={busy}>Cancel</Button>
            <Button onClick={doConvert} disabled={busy || !companyName.trim()}>
              {busy ? "Converting…" : "Convert"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Spam confirm */}
      <Dialog open={!!spamming} onOpenChange={(o) => !o && setSpamming(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Mark as spam?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This submission will be marked as spam and hidden from the "New" list.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSpamming(null)} disabled={busy}>Cancel</Button>
            <Button variant="danger" onClick={doSpam} disabled={busy}>
              {busy ? "Marking…" : "Mark spam"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}