import React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Tone = "solid" | "soft" | "outline";

// One map for every status in the app. Add new statuses here only.
const STATUS: Record<string, { label?: string; tone: Tone }> = {
  paid: { tone: "solid" },
  live: { tone: "solid" },
  done: { tone: "solid" },
  won: { tone: "solid" },
  published: { tone: "solid" },
  active: { tone: "solid" },
  succeeded: { tone: "solid" },
  overdue: { tone: "outline" },
  awaiting_client: { label: "Awaiting you", tone: "outline" },
  declined: { tone: "outline" },
  lost: { tone: "outline" },
  failed: { tone: "outline" },
};

const TONE: Record<Tone, string> = {
  solid: "border-transparent bg-foreground text-background",
  soft: "border-border bg-background text-muted-foreground",
  outline: "border-foreground/30 bg-transparent text-foreground",
};

export function StatusBadge({ status }: { status: string }) {
  const entry = STATUS[status] ?? { tone: "soft" as Tone };
  const label = entry.label ?? status.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

  return (
    <Badge variant="outline" className={cn("rounded-md px-2 py-0.5 text-[11px] font-medium", TONE[entry.tone])}>
      {label}
    </Badge>
  );
}