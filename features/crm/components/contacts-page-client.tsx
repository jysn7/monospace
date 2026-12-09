"use client";

import React, { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ArrowDown, ArrowUp, ListChecks, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/data/confirm-dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";
import { BulkBar } from "@/components/data/bulk-bar";
import { inputClass } from "@/components/forms/form-field";
import { useHasAccess } from "@/lib/auth/context-provider";
import { bulkDeleteContacts } from "../actions";
import type { GlobalContactRow } from "../queries";

export function ContactsPageClient({
  contacts,
  total,
  page,
  pageSize,
  companies,
  filters,
}: {
  contacts: GlobalContactRow[];
  total: number;
  page: number;
  pageSize: number;
  companies: { id: string; name: string }[];
  filters: {
    search: string;
    company: string;
    primary: boolean;
    sort: string;
    dir: string;
  };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [busy, start] = useTransition();
  const [search, setSearch] = useState(filters.search);
  const canEdit = useHasAccess("crm", "edit");

  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const ids = contacts.filter((c) => selected.has(c.id)).map((c) => c.id);
  const allSelected = contacts.length > 0 && ids.length === contacts.length;
  const someSelected = ids.length > 0 && !allSelected;
  const totalPages = Math.max(Math.ceil(total / pageSize), 1);

  useEffect(() => { setSearch(filters.search); }, [filters.search]);

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value); else next.delete(key);
    if (key !== "page") next.delete("page");
    router.push(`${pathname}?${next.toString()}`);
  }

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    setParam("q", search.trim() || null);
  }

  function toggle(id: string) {
    setSelected((s) => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }
  function toggleAll() {
    const next = new Set(selected);
    contacts.forEach((c) => (allSelected ? next.delete(c.id) : next.add(c.id)));
    setSelected(next);
  }
  function exit() { setSelecting(false); setSelected(new Set()); }

  function SortIcon({ col }: { col: string }) {
    if (filters.sort !== col) return null;
    return filters.dir === "asc" ? <ArrowUp className="ml-1 inline h-3 w-3" /> : <ArrowDown className="ml-1 inline h-3 w-3" />;
  }

  function toggleSort(col: "name" | "company") {
    if (filters.sort === col) setParam("dir", filters.dir === "asc" ? "desc" : "asc");
    else { setParam("sort", col); setParam("dir", "asc"); }
  }

  const hasFilters = filters.company || filters.primary || filters.search;

  return (
    <div className="flex flex-col">
      <PageHeader eyebrow="CRM" title="Contacts" description="All contacts across companies." />

      <form onSubmit={onSearch} className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts…"
            className={`${inputClass} pl-8`}
          />
        </div>

        <Select value={filters.company || "all"} onValueChange={(v) => setParam("company", v === "all" ? null : v)}>
          <SelectTrigger className="h-9 w-48 text-xs"><SelectValue placeholder="All companies" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All companies</SelectItem>
            {companies.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>

        <label className="flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-xs">
          <Checkbox checked={filters.primary} onCheckedChange={(v) => setParam("primary", v ? "1" : null)} />
          Primary only
        </label>

        {hasFilters && (
          <Button type="button" variant="ghost" size="sm" onClick={() => router.push(pathname)} className="h-9 gap-1 text-xs text-muted-foreground">
            <X className="h-3 w-3" /> Clear
          </Button>
        )}
      </form>

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th className="w-10 py-2.5 pl-4 pr-0">
                {canEdit && contacts.length > 0 && (
                  selecting ? (
                    <button onClick={exit} aria-label="Cancel" className="rounded-sm p-1 hover:bg-muted">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button onClick={() => setSelecting(true)} aria-label="Select" className="rounded-sm p-1 hover:bg-muted">
                      <ListChecks className="h-3.5 w-3.5" />
                    </button>
                  )
                )}
              </th>
              {selecting && (
                <th className="w-8 px-2 py-2">
                  <Checkbox checked={allSelected} indeterminate={someSelected} onCheckedChange={toggleAll} aria-label="Select all" />
                </th>
              )}
              <th className="px-4 py-2.5 text-left font-medium">
                <button onClick={() => toggleSort("name")} className="inline-flex items-center hover:text-foreground">
                  Name <SortIcon col="name" />
                </button>
              </th>
              <th className="px-4 py-2.5 text-left font-medium">
                <button onClick={() => toggleSort("company")} className="inline-flex items-center hover:text-foreground">
                  Company <SortIcon col="company" />
                </button>
              </th>
              <th className="px-4 py-2.5 text-left font-medium">Email</th>
              <th className="px-4 py-2.5 text-left font-medium">Phone</th>
              <th className="px-4 py-2.5 text-left font-medium">Title</th>
            </tr>
          </thead>
          <tbody>
            {contacts.length === 0 && (
              <tr className="border-t border-border">
                <td colSpan={5 + (selecting ? 1 : 0) + 1} className="px-4 py-8 text-center text-muted-foreground">
                  {total === 0 && !hasFilters ? "No contacts yet." : "No matches."}
                </td>
              </tr>
            )}
            {contacts.map((c) => {
              const isSelected = selected.has(c.id);
              return (
                <tr key={c.id} className={`border-t border-border hover:bg-muted/50 ${isSelected ? "bg-muted/30" : ""}`}>
                  <td className="w-10 py-3 pl-4 pr-0" />
                  {selecting && (
                    <td className="w-8 px-2 py-3">
                      <Checkbox checked={isSelected} onCheckedChange={() => toggle(c.id)} aria-label={`Select ${c.full_name}`} />
                    </td>
                  )}
                  <td className="px-4 py-3">
                    {c.full_name}
                    {c.is_primary && (
                      <span className="ml-1.5 rounded-sm bg-primary/20 px-1 text-[10px] uppercase text-primary">Primary</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <Link href={`/admin/crm/companies/${c.company_id}`} className="hover:underline">{c.company_name}</Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{c.email ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.job_title ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>{total === 0 ? "0 contacts" : `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} of ${total}`}</span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setParam("page", String(page - 1))} className="h-7 text-xs">Prev</Button>
          <span>Page {page} of {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setParam("page", String(page + 1))} className="h-7 text-xs">Next</Button>
        </div>
      </div>

      <BulkBar
        count={ids.length}
        onClear={exit}
        actions={
          canEdit && (
            <Button variant="outline" size="sm" onClick={() => setConfirmingDelete(true)} disabled={busy} className="h-7 text-xs text-danger hover:bg-danger-soft">
              Delete
            </Button>
          )
        }
      />

      <ConfirmDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        destructive
        title={`Delete ${ids.length} ${ids.length === 1 ? "contact" : "contacts"}?`}
        description="This can't be undone."
        confirmLabel="Delete"
        onConfirm={async () => {
          const { error } = await bulkDeleteContacts(ids);
          if (error) return { error };
          exit(); router.refresh();
        }}
      />
    </div>
  );
}