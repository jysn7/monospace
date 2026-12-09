"use client";

import React from "react";
import { X } from "lucide-react";

export function BulkBar({
  count,
  onClear,
  actions,
}: {
  count: number;
  onClear: () => void;
  actions: React.ReactNode;
}) {
  if (count === 0) return null;
  return (
    <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-md border border-border bg-background px-3 py-2 shadow-lg">
      <span className="text-sm font-medium">
        {count} selected
      </span>
      <div className="h-4 w-px bg-border" />
      <div className="flex items-center gap-2">{actions}</div>
      <button
        onClick={onClear}
        className="ml-1 rounded-sm p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label="Clear selection"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}