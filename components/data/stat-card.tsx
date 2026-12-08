import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { DotIcon } from "@/components/layout/dot-icon";

export function StatCard({
  label,
  value,
  hint,
  icon = 0,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: number;
}) {
  return (
    <Card className="rounded-lg border border-border bg-card py-0 shadow-none ring-0">
      <CardContent className="flex h-full flex-col justify-between gap-6 p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-background">
            <DotIcon index={icon} size={16} lava />
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-3xl font-semibold leading-none tracking-tight tabular-nums">{value}</span>
          {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
        </div>
      </CardContent>
    </Card>
  );
}