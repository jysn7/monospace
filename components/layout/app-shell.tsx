import React from "react";
import type { NavGroup } from "@/config/modules";
import { AppSidebar } from "./app-sidebar";
import { Topbar } from "./topbar";
import type { Org } from "./org-switcher";
import type { ShellUser } from "./user-menu";

export function AppShell({
  brandLabel,
  rootHref,
  groups,
  user,
  orgs,
  currentOrgId,
  settingsHref,
  sidebarFooter,
  children,
}: {
  brandLabel: string;
  rootHref: string;
  groups: NavGroup[];
  user: ShellUser;
  orgs?: Org[];
  currentOrgId?: string;
  settingsHref: string;
  sidebarFooter?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-foreground selection:text-background lg:flex">
      <AppSidebar brandLabel={brandLabel} groups={groups} footer={sidebarFooter} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          brandLabel={brandLabel}
          rootHref={rootHref}
          groups={groups}
          user={user}
          orgs={orgs}
          currentOrgId={currentOrgId}
          settingsHref={settingsHref}
          sidebarFooter={sidebarFooter}
        />
        <main className="px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}