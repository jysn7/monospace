import React from "react";
import { DotIcon } from "@/components/layout/dot-icon";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl bg-background px-6 py-12 text-center">
      <div className="text-foreground/60">
        <DotIcon index={3} size={36} />
      </div>
      <h3 className="text-lg tracking-tight">{title}</h3>
      {description && <p className="max-w-sm text-sm leading-relaxed text-foreground/50">{description}</p>}
      {action}
    </div>
  );
}