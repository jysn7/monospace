"use client";

import React from "react";
import Link from "next/link";
import { LogOut, Settings } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";
import { signOut } from "@/features/auth/actions";

export type ShellUser = {
  id?: string;
  name: string;
  email: string;
  role?: string;
  avatarUrl?: string;
};

function UserAvatar({ user, className }: { user: ShellUser; className?: string }) {
  return (
    <Avatar className={cn("rounded-sm after:rounded-sm", className)}>
      {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" className="rounded-sm" />}
      <AvatarFallback className="rounded-sm bg-linear-to-tr from-sun to-coral text-[10px] font-semibold text-ink">
        {initials(user.name)}
      </AvatarFallback>
    </Avatar>
  );
}

export function UserMenu({ user, settingsHref }: { user: ShellUser; settingsHref: string }) {
  async function handleSignOut() {
    const { error } = await signOut();
    if (error) {
      console.error("[user-menu] signOut error:", error);
      return;
    }
    window.location.href = "/login";
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="inline-flex h-8 items-center gap-2 rounded-md border border-border bg-background px-1 text-sm text-foreground outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 md:pr-2"
      >
        <UserAvatar user={user} className="h-6 w-6" />
        <span className="hidden max-w-32 truncate tracking-tight md:inline">{user.name}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-lg border border-border">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-2.5 py-2 font-normal">
            <UserAvatar user={user} className="h-8 w-8" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-sm font-medium text-foreground">{user.name}</span>
              <span className="truncate text-xs text-muted-foreground">{user.email}</span>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        {user.role && (
          <div className="px-2 pb-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-linear-to-br from-sun via-berry to-grape" />
              {user.role}
            </span>
          </div>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href={settingsHref} />} className="gap-2 rounded-md text-sm">
            <Settings className="h-3.5 w-3.5 text-muted-foreground" />
            Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="gap-2 rounded-md text-sm" onClick={handleSignOut}>
          <LogOut className="h-3.5 w-3.5 text-muted-foreground" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}