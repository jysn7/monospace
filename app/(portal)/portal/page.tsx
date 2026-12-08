import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { Panel } from "@/components/data/panel";
import { StatCard } from "@/components/data/stat-card";
import { MiniTable } from "@/components/data/mini-table";
import { StatusBadge } from "@/components/data/status-badge";
import { ActivityTimeline } from "@/components/data/activity-timeline";
import { Money } from "@/components/data/money";
import { formatDate, formatMoney } from "@/lib/format";
import { portalMock } from "@/lib/mock/dashboard";

export default function PortalHomePage() {
  const { projects, invoices, openRequests, activity } = portalMock;

  const unpaid = invoices.filter((i) => i.status === "sent" || i.status === "overdue");
  const unpaidTotal = unpaid.reduce((sum, i) => sum + i.amountCents, 0);
  const nextDue = projects.map((p) => p.dueOn).sort()[0] ?? null;

  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title="Your overview."
        description="Everything we're working on for you, in one place."
        actions={
          <Button asChild className="h-11 rounded-xl bg-foreground px-5 text-sm tracking-tight text-background hover:bg-foreground/90">
            <Link href="/portal/requests/new">New request</Link>
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active projects" value={projects.length} icon={1} />
        <StatCard label="Open requests" value={openRequests} icon={2} />
        <StatCard
          label="Unpaid invoices"
          value={unpaid.length}
          hint={unpaid.length ? `${formatMoney(unpaidTotal)} due` : "All settled"}
          icon={4}
        />
        <StatCard label="Next deadline" value={formatDate(nextDue)} icon={5} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Projects" description="What's in progress">
          <MiniTable
            rows={projects}
            getKey={(p) => p.id}
            empty="No active projects."
            columns={[
              {
                key: "name",
                header: "Project",
                render: (p) => (
                  <Link href={`/portal/projects/${p.id}`} className="text-foreground underline-offset-4 hover:underline">
                    {p.name}
                  </Link>
                ),
              },
              { key: "status", header: "Status", render: (p) => <StatusBadge status={p.status} /> },
              { key: "due", header: "Due", align: "right", render: (p) => formatDate(p.dueOn) },
            ]}
          />
        </Panel>

        <Panel title="Invoices" description="Most recent" action={{ label: "View all", href: "/portal/invoices" }}>
          <MiniTable
            rows={invoices}
            getKey={(i) => i.id}
            empty="No invoices yet."
            columns={[
              {
                key: "number",
                header: "Invoice",
                render: (i) => (
                  <Link href={`/portal/invoices/${i.id}`} className="text-foreground underline-offset-4 hover:underline">
                    {i.number}
                  </Link>
                ),
              },
              { key: "status", header: "Status", render: (i) => <StatusBadge status={i.status} /> },
              { key: "amount", header: "Amount", align: "right", render: (i) => <Money cents={i.amountCents} /> },
            ]}
          />
        </Panel>

        <Panel title="Recent activity" description="Updates on your work" className="xl:col-span-2">
          <ActivityTimeline items={activity} />
        </Panel>
      </div>
    </>
  );
}