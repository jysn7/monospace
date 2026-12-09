// components/layout/topbar.tsx
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { NavGroup } from "@/config/modules";
import { MobileNav } from "./mobile-nav";
import { OrgSwitcher, type Org } from "./org-switcher";
import { UserMenu, type ShellUser } from "./user-menu";

const labelFor = (segment: string) =>
  /^[0-9a-f-]{8,}$/i.test(segment) || /^\d+$/.test(segment)
    ? "Details"
    : segment.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

export function Topbar({
  brandLabel,
  rootHref,
  groups,
  user,
  orgs,
  currentOrgId,
  settingsHref,
  sidebarFooter,
}: {
  brandLabel: string;
  rootHref: string;
  groups: NavGroup[];
  user: ShellUser;
  orgs?: Org[];
  currentOrgId?: string;
  settingsHref: string;
  sidebarFooter?: React.ReactNode;
}) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean).slice(1);

  const trail = [
    { label: "Dashboard", href: rootHref },
    ...segments.map((seg, i) => ({
      label: labelFor(seg),
      href: rootHref + "/" + segments.slice(0, i + 1).join("/"),
    })),
  ];

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/80 px-4 backdrop-blur md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <MobileNav brandLabel={brandLabel} groups={groups} footer={sidebarFooter} />
        <Breadcrumb>
          <BreadcrumbList className="flex-nowrap text-sm text-muted-foreground">
            {trail.map((crumb, i) => {
              const last = i === trail.length - 1;
              return (
                <React.Fragment key={crumb.href}>
                  <BreadcrumbItem className={last ? "min-w-0" : "hidden shrink-0 md:inline-flex"}>
                    {last ? (
                      <BreadcrumbPage className="truncate text-foreground">
                        {crumb.label}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink
                        render={
                          <Link
                            href={crumb.href}
                            className="transition hover:text-foreground"
                          >
                            {crumb.label}
                          </Link>
                        }
                      />
                    )}
                  </BreadcrumbItem>
                  {!last && <BreadcrumbSeparator className="hidden md:block" />}
                </React.Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-1.5">
        {orgs && orgs.length > 0 && (
          <OrgSwitcher orgs={orgs} currentId={currentOrgId ?? orgs[0].id} />
        )}
        <UserMenu user={user} settingsHref={settingsHref} />
      </div>
    </header>
  );
}