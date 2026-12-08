"use client";

import React, { useTransition } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";
import { switchOrg } from "@/features/team/actions";

export type Org = { id: string; name: string };

const lava = "bg-linear-to-tr from-coral via-berry to-grape text-white";

export function OrgSwitcher({ orgs, currentId }: { orgs: Org[]; currentId: string }) {
  const [pending, start] = useTransition();
  const current = orgs.find((o) => o.id === currentId) ?? orgs[0];

  function onPick(id: string) {
    if (id === currentId) return;
    start(async () => {
      await switchOrg(id);
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={pending}
        className="inline-flex h-8 items-center gap-2 rounded-md bg-background pl-1 pr-2 text-sm text-foreground outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50"
      >
        <span className={cn("flex h-7 w-7 items-center justify-center rounded-sm text-[10px] font-medium", lava)}>
          {initials(current.name)}
        </span>
        <span className="hidden font-semibold max-w-40 truncate tracking-tight sm:inline">{current.name}</span>
        <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-lg border border-border">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Switch company
          </DropdownMenuLabel>
          {orgs.map((org) => {
            const active = org.id === currentId;
            return (
              <DropdownMenuItem
                key={org.id}
                onClick={() => onPick(org.id)}
                className="flex items-center gap-2.5 rounded-md text-sm"
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-[10px] font-medium",
                    active ? lava : "border border-border bg-background text-muted-foreground"
                  )}
                >
                  {initials(org.name)}
                </span>
                <span className="flex-1 truncate">{org.name}</span>
                {active && <Check className="h-3.5 w-3.5 text-berry" />}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}