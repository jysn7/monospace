import React from "react";
import { Badge } from "@/components/ui/badge";

export function Pill({ children }: { children: React.ReactNode }) {
  return (
    <Badge variant="secondary" className="w-fit gap-2 rounded-full bg-foreground/5 px-3 py-1 font-normal">
      <span className="h-1.5 w-1.5 rounded-full bg-foreground/60" />
      <span className="text-xs tracking-widest text-foreground/60">{children}</span>
    </Badge>
  );
}