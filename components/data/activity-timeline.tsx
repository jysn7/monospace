import React from "react";

export type ActivityItem = { id: string; title: string; detail?: string; at: string };

export function ActivityTimeline({ items, empty = "No activity yet." }: { items: ActivityItem[]; empty?: string }) {
  if (items.length === 0) {
    return <p className="rounded-xl bg-background px-4 py-8 text-center text-sm text-foreground/40">{empty}</p>;
  }

  return (
    <ol className="flex flex-col">
      {items.map((item, i) => (
        <li key={item.id} className="flex gap-4">
          <div className="flex flex-col items-center">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/60" />
            {i < items.length - 1 && <span className="my-1 w-px flex-1 bg-foreground/10" />}
          </div>
          <div className="flex flex-col gap-0.5 pb-6">
            <span className="text-sm tracking-tight">{item.title}</span>
            {item.detail && <span className="text-xs text-foreground/50">{item.detail}</span>}
            <span className="text-xs text-foreground/30">{item.at}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}