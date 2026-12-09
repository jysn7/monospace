"use client";

import React, { useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  MessageSquare, Phone, Mail, MessageCircle, Calendar, FileText, X, ChevronLeft, ChevronRight,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/data/status-badge";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";
import type { ActivityFeedRow } from "../queries";

const TYPE_ICON: Record<string, React.ReactNode> = {
  note: <MessageSquare className="h-3.5 w-3.5" />,
  call: <Phone className="h-3.5 w-3.5" />,
  email: <Mail className="h-3.5 w-3.5" />,
  whatsapp: <MessageCircle className="h-3.5 w-3.5" />,
  meeting: <Calendar className="h-3.5 w-3.5" />,
  audit_sent: <FileText className="h-3.5 w-3.5" />,
};

const TYPES = ["note", "call", "email", "whatsapp", "meeting", "audit_sent"] as const;

const pretty = (v: string) => v.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

const formatWhen = (iso: string) =>
  new Date(iso).toLocaleString("en-ZA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const chip = "h-5 rounded-md px-1.5 text-[11px] font-normal text-muted-foreground";

export function ActivitiesPageClient({
  activities,
  companies,
  teamMembers,
  page,
  pageSize,
  filters,
}: {
  activities: ActivityFeedRow[];
  companies: { id: string; name: string }[];
  teamMembers: { id: string; name: string }[];
  page: number;
  pageSize: number;
  filters: { type: string; user: string; company: string };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, start] = useTransition();

  function go(params: URLSearchParams) {
    const qs = params.toString();
    start(() => router.push(qs ? `${pathname}?${qs}` : pathname));
  }

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    go(next);
  }

  const hasFilters = !!(filters.type || filters.user || filters.company);

  const typeLabel = filters.type ? pretty(filters.type) : "All types";
  const userLabel = teamMembers.find((m) => m.id === filters.user)?.name ?? "All users";
  const companyLabel = companies.find((c) => c.id === filters.company)?.name ?? "All companies";

  return (
    <div className="flex flex-col">
      <PageHeader eyebrow="CRM" title="Activity" description="Recent activity across your workspace." />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Select value={filters.type || "all"} onValueChange={(v) => setParam("type", !v || v === "all" ? null : v)}>
          <SelectTrigger aria-label="Filter by type" className="h-8 w-36 text-xs">
            <SelectValue>{typeLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {TYPES.map((t) => (
              <SelectItem key={t} value={t}>{pretty(t)}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.user || "all"} onValueChange={(v) => setParam("user", !v || v === "all" ? null : v)}>
          <SelectTrigger aria-label="Filter by user" className="h-8 w-40 text-xs">
            <SelectValue>{userLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All users</SelectItem>
            {teamMembers.map((m) => (
              <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.company || "all"} onValueChange={(v) => setParam("company", !v || v === "all" ? null : v)}>
          <SelectTrigger aria-label="Filter by company" className="h-8 w-48 text-xs">
            <SelectValue>{companyLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All companies</SelectItem>
            {companies.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => go(new URLSearchParams())}
            className="h-8 gap-1 text-xs text-muted-foreground"
          >
            <X className="h-3 w-3" /> Clear
          </Button>
        )}
      </div>

      <div
        className={cn(
          "overflow-hidden rounded-lg border border-border bg-card transition-opacity",
          loading && "opacity-60"
        )}
        aria-busy={loading}
      >
        {activities.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">
            {hasFilters ? "No activity matches these filters." : "No activity yet."}
          </p>
        ) : (
          <ol className="divide-y divide-border">
            {activities.map((a) => (
              <li key={a.id} className="flex gap-3 px-4 py-3.5">
                <Avatar className="mt-0.5 h-7 w-7 shrink-0 rounded-sm after:rounded-sm">
                  <AvatarFallback className="rounded-sm bg-muted text-[10px] font-medium text-muted-foreground">
                    {a.user_name ? initials(a.user_name) : "?"}
                  </AvatarFallback>
                </Avatar>

                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-sm font-medium">{a.user_name ?? "Unknown"}</span>
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        {TYPE_ICON[a.type]}
                        <StatusBadge status={a.type} />
                      </span>
                    </div>
                    <time dateTime={a.occurred_at} className="text-xs text-muted-foreground">
                      {formatWhen(a.occurred_at)}
                    </time>
                  </div>

                  {a.body && (
                    <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{a.body}</p>
                  )}

                  {((a.company_id && a.company_name) || (a.deal_id && a.deal_title) || (a.contact_id && a.contact_name)) && (
                    <div className="flex flex-wrap gap-1.5">
                      {a.company_id && a.company_name && (
                        <Badge
                          variant="outline"
                          className={cn(chip, "hover:bg-muted hover:text-foreground")}
                          render={<Link href={`/admin/crm/companies/${a.company_id}`} />}
                        >
                          {a.company_name}
                        </Badge>
                      )}
                      {a.deal_id && a.deal_title && (
                        <Badge variant="outline" className={chip}>Deal: {a.deal_title}</Badge>
                      )}
                      {a.contact_id && a.contact_name && (
                        <Badge variant="outline" className={chip}>Contact: {a.contact_name}</Badge>
                      )}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="mt-3 flex items-center justify-end gap-2 text-xs text-muted-foreground">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1 || loading}
          onClick={() => setParam("page", String(page - 1))}
          className="h-8 gap-1 text-xs"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Prev
        </Button>
        <span className="tabular-nums">Page {page}</span>
        <Button
          variant="outline"
          size="sm"
          disabled={activities.length < pageSize || loading}
          onClick={() => setParam("page", String(page + 1))}
          className="h-8 gap-1 text-xs"
        >
          Next <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}