import React from "react";
import { cn } from "@/lib/utils";

export const MODULES = ["crm", "delivery", "billing", "cms", "settings", "team"] as const;
export const LEVELS = ["none", "view", "edit", "manage"] as const;
export type Level = (typeof LEVELS)[number];

export const label = (v: string) =>
  v === "crm" || v === "cms" ? v.toUpperCase() : v.charAt(0).toUpperCase() + v.slice(1);

export const dot = "h-1.5 w-1.5 shrink-0 rounded-full bg-linear-to-br from-sun via-berry to-grape";

export function ModuleAccess({
  access,
  onChange,
}: {
  access: Record<string, Level>;
  onChange: (module: string, level: Level) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-muted-foreground">Module access</span>
      <div className="grid grid-cols-2 divide-x divide-border rounded-md border border-border bg-card">
        {[MODULES.slice(0, 3), MODULES.slice(3)].map((column, i) => (
          <div key={i} className="flex flex-col gap-2 p-3">
            {column.map((m) => (
              <label key={m} className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-1.5 text-sm">
                  <span aria-hidden="true" className={cn(dot, (access[m] ?? "none") === "none" && "bg-border bg-none")} />
                  <span className="truncate">{label(m)}</span>
                </span>
                <select
                  value={access[m] ?? "none"}
                  onChange={(e) => onChange(m, e.target.value as Level)}
                  className="h-8 rounded-md border border-border bg-background px-1.5 text-xs outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  {LEVELS.map((l) => <option key={l} value={l}>{label(l)}</option>)}
                </select>
              </label>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}