import React from "react";
import { MaskedHeading } from "./masked-heading";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-end md:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        <span className="w-fit rounded-md border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          {eyebrow}
        </span>
        <MaskedHeading text={title} className="max-w-xl text-2xl font-semibold leading-tight tracking-tight md:text-3xl" />
        {description && <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}