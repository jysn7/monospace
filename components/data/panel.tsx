import React from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function Panel({
  title,
  description,
  action,
  actions,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: { label: string; href: string };
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("gap-4 rounded-lg border border-border bg-card py-4 shadow-none ring-0", className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 px-4 md:px-5">
        <div className="flex min-w-0 flex-col gap-1">
          <CardTitle className="text-sm font-semibold tracking-tight">{title}</CardTitle>
          {description && <CardDescription className="text-xs text-muted-foreground">{description}</CardDescription>}
        </div>
        {action && (
          <Link
            href={action.href}
            className="shrink-0 rounded-md border border-border bg-background px-2 py-1 text-xs text-muted-foreground outline-none transition hover:border-berry/50 hover:text-berry focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {action.label} ↗
          </Link>
        )}
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </CardHeader>
      <CardContent className="px-4 md:px-5">{children}</CardContent>
    </Card>
  );
}