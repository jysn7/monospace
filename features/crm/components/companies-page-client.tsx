"use client";

import React, { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Search, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/data/confirm-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/data/status-badge";
import { BulkBar } from "@/components/data/bulk-bar";
import { inputClass } from "@/components/forms/form-field";
import { NewCompanySheet } from "./new-company-sheet";
import { ImportCompaniesSheet } from "./import-companies-sheet";
import { bulkDeleteCompanies, bulkAssignCompanies } from "../actions";
import { useHasAccess } from "@/lib/auth/context-provider";
import type { CompanyRow, LeadSource } from "../queries";

const STAGES = ["lead", "prospect", "client", "churned", "lost"] as const;

export function CompaniesPageClient({
  orgId,
  companies,
  total,
  page,
  pageSize,
  sources,
  teamMembers,
  filters,
}: {
  orgId: string;
  companies: CompanyRow[];
  total: number;
  page: number;
  pageSize: number;
  sources: LeadSource[];
  teamMembers: { id: string; name: string }[];
  filters: {
    search: string;
    stage: string;
    owner: string;
    source: string;
    sort: string;
    dir: string;
  };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [busy, start] = useTransition();
  const [search, setSearch] = useState(filters.search);
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectKey, setSelectKey] = useState(0);

  const canEdit = useHasAccess("crm", "edit");
  const canManage = useHasAccess("crm", "manage");
  const selectable = canEdit || canManage;

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const anchor = useRef<string | null>(null);
  const shift = useRef(false);

  const ids = companies.filter((c) => selected.has(c.id)).map((c) => c.id);
  const allSelected = companies.length > 0 && ids.length === companies.length;
  const someSelected = ids.length > 0 && !allSelected;

  const totalPages = Math.max(Math.ceil(total / pageSize), 1);
  const hasFilters = !!(filters.stage || filters.owner || filters.source || filters.search);

  useEffect(() => {
    setSearch(filters.search);
  }, [filters.search]);

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    router.push(`${pathname}?${next.toString()}`);
  }

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setParam("q", search.trim() || null);
  }

  function clear() {
    setSelected(new Set());
    anchor.current = null;
  }

  function toggleAll() {
    const next = new Set(selected);
    companies.forEach((c) => (allSelected ? next.delete(c.id) : next.add(c.id)));
    setSelected(next);
  }

  function toggleRow(id: string, checked: boolean) {
    const next = new Set(selected);
    const from = companies.findIndex((c) => c.id === anchor.current);
    const to = companies.findIndex((c) => c.id === id);
    if (shift.current && from !== -1 && to !== -1) {
      const [lo, hi] = [Math.min(from, to), Math.max(from, to)];
      for (let i = lo; i <= hi; i++) {
        checked ? next.add(companies[i].id) : next.delete(companies[i].id);
      }
    } else {
      checked ? next.add(id) : next.delete(id);
    }
    anchor.current = id;
    setSelected(next);
  }

  useEffect(() => {
    if (ids.length === 0 || confirmingDelete) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const el = document.activeElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return;
      clear();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ids.length, confirmingDelete]);

  function assign(ownerId: string) {
    if (ids.length === 0) return;
    setError(null);
    start(async () => {
      const { error } = await bulkAssignCompanies(ids, ownerId);
      if (error) {
        setError(error);
        setSelectKey((k) => k + 1);
        return;
      }
      clear();
      router.refresh();
    });
  }

  function toggleSort(col: "name" | "stage") {
    if (filters.sort === col) {
      setParam("dir", filters.dir === "asc" ? "desc" : "asc");
    } else {
      setParam("sort", col);
      setParam("dir", "asc");
    }
  }

  function SortIcon({ col }: { col: "name" | "stage" }) {
    if (filters.sort !== col) return null;
    return filters.dir === "asc"
      ? <ArrowUp className="ml-1 inline h-3 w-3" />
      : <ArrowDown className="ml-1 inline h-3 w-3" />;
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="CRM"
        title="Companies"
        description="All companies in your workspace."
        actions={
          <div className="flex items-center gap-2">
            {canEdit && (
              <Button variant="outline" onClick={() => setImporting(true)} className="gap-1">
                <Upload className="h-3.5 w-3.5" /> Import
              </Button>
            )}
            <Button onClick={() => setCreating(true)} className="gap-1">
              <Plus className="h-3.5 w-3.5" /> New company
            </Button>
          </div>
        }
      />

      <form onSubmit={onSearchSubmit} className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies…"
            aria-label="Search companies"
            className={`${inputClass} pl-8`}
          />
        </div>

        <Select value={filters.stage || "all"} onValueChange={(v) => setParam("stage", v === "all" ? null : v)}>
          <SelectTrigger className="h-9 w-36 text-xs"><SelectValue placeholder="All stages" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All stages</SelectItem>
            {STAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select value={filters.owner || "all"} onValueChange={(v) => setParam("owner", v === "all" ? null : v)}>
          <SelectTrigger className="h-9 w-40 text-xs"><SelectValue placeholder="All owners" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All owners</SelectItem>
            {teamMembers.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select value={filters.source || "all"} onValueChange={(v) => setParam("source", v === "all" ? null : v)}>
          <SelectTrigger className="h-9 w-40 text-xs"><SelectValue placeholder="All sources" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All sources</SelectItem>
            {sources.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button type="button" variant="ghost" size="sm" onClick={() => router.push(pathname)} className="h-9 gap-1 text-xs text-muted-foreground">
            <X className="h-3 w-3" /> Clear
          </Button>
        )}
      </form>

      {error && (
        <div role="alert" className="mb-3 flex items-center justify-between gap-3 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger">
          {error}
          <button onClick={() => setError(null)} className="underline underline-offset-2">Dismiss</button>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr>
              {selectable && (
                <th className="w-10 py-2.5 pl-4 pr-0 text-left">
                  {companies.length > 0 && (
                    <Checkbox
                      checked={allSelected}
                      indeterminate={someSelected}
                      onCheckedChange={toggleAll}
                      aria-label={allSelected ? "Deselect all" : "Select all"}
                    />
                  )}
                </th>
              )}
              <th className="px-4 py-2.5 text-left font-medium">
                <button onClick={() => toggleSort("name")} className="inline-flex items-center hover:text-foreground">
                  Name <SortIcon col="name" />
                </button>
              </th>
              <th className="px-4 py-2.5 text-left font-medium">
                <button onClick={() => toggleSort("stage")} className="inline-flex items-center hover:text-foreground">
                  Stage <SortIcon col="stage" />
                </button>
              </th>
              <th className="px-4 py-2.5 text-left font-medium">Industry</th>
              <th className="px-4 py-2.5 text-left font-medium">Owner</th>
            </tr>
          </thead>
          <tbody>
            {companies.length === 0 && (
              <tr className="border-t border-border">
                <td colSpan={4 + (selectable ? 1 : 0)} className="px-4 py-8 text-center text-muted-foreground">
                  {total === 0 && !hasFilters ? "No companies yet." : "No matches."}
                </td>
              </tr>
            )}
            {companies.map((c) => {
              const isSelected = selected.has(c.id);
              return (
                <tr
                  key={c.id}
                  data-selected={isSelected || undefined}
                  className="border-t border-border transition-colors hover:bg-muted/50 data-[selected]:bg-muted/60"
                >
                  {selectable && (
                    <td className="w-10 py-3 pl-4 pr-0" onClickCapture={(e) => { shift.current = e.shiftKey; }}>
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(v) => toggleRow(c.id, !!v)}
                        aria-label={`Select ${c.name}`}
                      />
                    </td>
                  )}
                  <td className="px-4 py-3">
                    <Link href={`/admin/crm/companies/${c.id}`} className="font-medium hover:underline">
                      {c.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={c.lifecycle_stage} /></td>
                  <td className="px-4 py-3 text-muted-foreground">{c.industry ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.owner_name ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {total === 0 ? "0 companies" : `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} of ${total}`}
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

      <NewCompanySheet open={creating} onOpenChange={setCreating} orgId={orgId} />
      <ImportCompaniesSheet open={importing} onOpenChange={setImporting} orgId={orgId} />

      <BulkBar
        count={ids.length}
        onClear={clear}
        actions={
          <>
            {canEdit && teamMembers.length > 0 && (
              <Select key={selectKey} onValueChange={(val) => { if (typeof val === "string") assign(val); }} disabled={busy}>
                <SelectTrigger className="h-7 w-44 text-xs"><SelectValue placeholder="Reassign owner…" /></SelectTrigger>
                <SelectContent>
                  {teamMembers.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            {canManage && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmingDelete(true)}
                disabled={busy}
                className="h-7 text-xs text-danger hover:bg-danger-soft hover:text-danger"
              >
                Delete
              </Button>
            )}
          </>
        }
      />

      <ConfirmDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        destructive
        title={`Delete ${ids.length} ${ids.length === 1 ? "company" : "companies"}?`}
        description="This can't be undone."
        confirmLabel="Delete"
        onConfirm={async () => {
          const { error } = await bulkDeleteCompanies(ids);
          if (error) return { error };
          clear();
          router.refresh();
        }}
      />
    </div>
  );
}