// src/app/(portal)/portal/layout.tsx
import React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { AccessProvider } from "@/lib/auth/context-provider";
import { portalNav } from "@/config/nav.portal";
import { requireClient } from "@/lib/auth/require-access";
import { Card, CardContent } from "@/components/ui/card";

function PortalHelp() {
  return (
    <Card className="rounded-md border border-border bg-background py-0 shadow-none">
      <CardContent className="flex flex-col gap-2 p-4">
        <span className="text-sm font-medium tracking-tight">Need a hand?</span>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Send us a request and we&apos;ll get back to you within one working day.
        </p>
        <a
          href="/portal/requests/new"
          className="text-xs text-muted-foreground underline underline-offset-4 decoration-border transition hover:text-foreground hover:decoration-foreground"
        >
          New request ↗
        </a>
      </CardContent>
    </Card>
  );
}

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireClient();
  const current = ctx.client[0];

  return (
    <AccessProvider
      value={{
        userId: ctx.userId,
        profile: ctx.profile,
        staff: ctx.staff,
        client: ctx.client,
        currentOrgId: current.organization_id,
        access: {},
      }}
    >
      <AppShell
        brandLabel={current.company_name}
        rootHref="/portal"
        groups={portalNav}
        user={{
          id: ctx.userId,
          name: ctx.profile.full_name,
          email: "",
          avatarUrl: ctx.profile.avatar_url ?? undefined,
        }}
        orgs={ctx.client.map((c) => ({ id: c.organization_id, name: c.company_name }))}
        currentOrgId={current.organization_id}
        settingsHref="/portal"
        sidebarFooter={<PortalHelp />}
      >
        {children}
      </AppShell>
    </AccessProvider>
  );
}