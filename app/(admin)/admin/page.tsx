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
import { AccessGate } from "@/components/feedback/access-gate";
import { formatDate, formatMoney } from "@/lib/format";
import { adminMock } from "@/lib/mock/dashboard";

export default function AdminHomePage() {
  const { stats, leads, requests, activity } = adminMock;

  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title="Studio overview."
        description="Leads, client work and billing at a glance."
        actions={
          <AccessGate module="crm">
            <Button asChild variant="default">
              <Link href="/admin/crm/pipeline">Open pipeline</Link>
            </Button>
          </AccessGate>
        }
      />

      {/* Widgets only render for people with access to their module */}
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AccessGate module="crm">
          <StatCard label="New leads" value={stats.newLeads} icon={2} />
        </AccessGate>
        <AccessGate module="delivery">
          <StatCard label="Open requests" value={stats.openRequests} icon={7} />
        </AccessGate>
        <AccessGate module="billing">
          <StatCard
            label="Unpaid invoices"
            value={stats.unpaid.count}
            hint={`${formatMoney(stats.unpaid.totalCents)} outstanding`}
            icon={4}
          />
        </AccessGate>
        <AccessGate module="delivery">
          <StatCard label="Active projects" value={stats.activeProjects} icon={1} />
        </AccessGate>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AccessGate module="crm">
          <Panel title="Latest leads" description="From your contact and planner forms" action={{ label: "View all", href: "/admin/crm/pipeline" }}>
            <MiniTable
              rows={leads}
              getKey={(l) => l.id}
              empty="No leads yet."
              columns={[
                {
                  key: "name",
                  header: "Name",
                  render: (l) => (
                    <span className="flex flex-col">
                      <span className="text-foreground">{l.name}</span>
                      {l.company && <span className="text-xs text-foreground/40">{l.company}</span>}
                    </span>
                  ),
                },
                { key: "status", header: "Status", render: (l) => <StatusBadge status={l.status} /> },
                { key: "date", header: "Received", align: "right", render: (l) => formatDate(l.createdAt) },
              ]}
            />
          </Panel>
        </AccessGate>

        <AccessGate module="delivery">
          <Panel title="Open requests" description="Waiting on you" action={{ label: "View all", href: "/admin/delivery/requests" }}>
            <MiniTable
              rows={requests}
              getKey={(r) => r.id}
              empty="Nothing waiting."
              columns={[
                { key: "title", header: "Request", render: (r) => <span className="text-foreground">{r.title}</span> },
                { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
                { key: "date", header: "Opened", align: "right", render: (r) => formatDate(r.createdAt) },
              ]}
            />
          </Panel>
        </AccessGate>

        <Panel title="Recent activity" description="Across the studio" className="xl:col-span-2">
          <ActivityTimeline items={activity} />
        </Panel>
      </div>
    </>
  );
}