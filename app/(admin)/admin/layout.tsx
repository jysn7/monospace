// src/app/(admin)/admin/layout.tsx
import React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { AccessProvider } from "@/lib/auth/context-provider";
import { adminNav } from "@/config/nav.admin";
import { requireStaff } from "@/lib/auth/require-access";
import { activeOrgCookie } from "@/lib/auth/active-org";
import type { AccessMap } from "@/lib/auth/context-provider";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireStaff("crm", "view"); // any staff membership

  const currentOrgId = (await activeOrgCookie()) ?? ctx.staff[0].organization_id;
  const current = ctx.staff.find((s) => s.organization_id === currentOrgId) ?? ctx.staff[0];
  const access: AccessMap = current.role === "owner" || current.role === "admin"
    ? { crm: "manage", delivery: "manage", billing: "manage", content: "manage", team: "manage", settings: "manage" }
    : current.access;

  return (
    <AccessProvider
      value={{
        userId: ctx.userId,
        profile: ctx.profile,
        staff: ctx.staff,
        client: ctx.client,
        currentOrgId: current.organization_id,
        access,
      }}
    >
      <AppShell
        brandLabel="Studio Admin"
        rootHref="/admin"
        groups={adminNav}
        user={{ id: ctx.userId, name: ctx.profile.full_name, email: "", avatarUrl: ctx.profile.avatar_url ?? undefined }}
        orgs={ctx.staff.map((s) => ({ id: s.organization_id, name: s.organization_name }))}
        currentOrgId={current.organization_id}
        settingsHref="/admin/settings"
      >
        {children}
      </AppShell>
    </AccessProvider>
  );
}