"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { NavGroup } from "@/config/modules";
import { SidebarBrand, SidebarNav } from "./app-sidebar";

export function MobileNav({
  brandLabel,
  groups,
  footer,
}: {
  brandLabel: string;
  groups: NavGroup[];
  footer?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Open menu"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground outline-none transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 lg:hidden"
      >
        <Menu className="h-4 w-4" />
      </SheetTrigger>
      <SheetContent
        side="left"
        className="gap-0 overflow-hidden rounded-lg border border-border bg-card p-0 data-[side=left]:inset-y-2 data-[side=left]:left-2 data-[side=left]:h-auto data-[side=left]:w-[80%] data-[side=left]:max-w-72"
      >
        <div className="h-0.5 shrink-0 bg-linear-to-r from-sun via-berry to-grape" />
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-8 overflow-y-auto px-3 py-4">
          <div className="flex flex-col gap-8">
            <SheetHeader className="p-0 text-left">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SidebarBrand label={brandLabel} />
            </SheetHeader>
            <SidebarNav groups={groups} onNavigate={() => setOpen(false)} />
          </div>
          {footer}
        </div>
      </SheetContent>
    </Sheet>
  );
}