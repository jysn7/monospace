"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useHasAccess } from "@/lib/auth/context-provider";
import type { NavGroup, NavItem } from "@/config/modules";
import { DotIcon } from "./dot-icon";

const isActive = (pathname: string, item: NavItem) =>
  item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");

export function SidebarBrand({ label, href = "/" }: { label: string; href?: string }) {
  return (
    <div className="flex flex-col gap-3">
      <Link href={href} className="text-sm font-semibold tracking-tight text-foreground">
        monospace
      </Link>
      <div className="flex w-fit items-center gap-2 rounded-md bg-background px-2 py-0.5">
        <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-amber-400 via-rose-500 to-violet-500" />
        <span className="text-[11px] text-muted-foreground">{label}</span>
      </div>
    </div>
  );
}

function NavItemRow({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const allowed = useHasAccess(item.access?.module ?? "", item.access?.level ?? "view");
  if (item.access && !allowed) return null;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition",
        active
          ? "bg-foreground/80 shadow text-background"
          : "text-muted-foreground hover:bg-background hover:text-foreground"
      )}
    >
      <DotIcon index={item.icon} size={12} lava={active} />
      <span className="tracking-tight">{item.label}</span>
      {item.badge !== undefined && (
        <span className="ml-auto text-[11px] tabular-nums opacity-60">{item.badge}</span>
      )}
    </Link>
  );
}

export function SidebarNav({ groups, onNavigate }: { groups: NavGroup[]; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="flex flex-col gap-6">
      {groups.map((group, gi) => (
        <div key={gi} className="flex flex-col gap-0.5">
          {group.title && (
            <span className="mb-1 px-2.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {group.title}
            </span>
          )}
          {group.items.map((item) => (
            <NavItemRow
              key={item.href}
              item={item}
              active={isActive(pathname, item)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      ))}
    </nav>
  );
}

export function AppSidebar({
  brandLabel,
  groups,
  footer,
}: {
  brandLabel: string;
  groups: NavGroup[];
  footer?: React.ReactNode;
}) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 p-1 lg:flex">
      <div className="flex flex-1 flex-col justify-between gap-8 overflow-y-auto rounded-lg bg-muted/50 px-3 py-4">
        <div className="flex flex-col gap-8">
          <SidebarBrand label={brandLabel} />
          <SidebarNav groups={groups} />
        </div>
        {footer}
      </div>
    </aside>
  );
}