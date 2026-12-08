// Presentational wrapper. Works with react-hook-form later: pass register() props to the child <Input />.
import React from "react";
import { Label } from "@/components/ui/label";

export function FormField({
  label,
  htmlFor,
  hint,
  error,
  action,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  action?: React.ReactNode; // e.g. a "Forgot password?" link
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={htmlFor} className="text-xs font-normal tracking-widest text-foreground/50">
          {label}
        </Label>
        {action}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-foreground">{error}</p>
      ) : hint ? (
        <p className="text-xs text-foreground/30">{hint}</p>
      ) : null}
    </div>
  );
}

export const inputClass =
  "h-11 rounded-xl border-foreground/10 bg-background px-4 text-sm tracking-tight placeholder:text-foreground/30 focus-visible:border-foreground/40 focus-visible:ring-0";

export const primaryButtonClass =
  "h-11 w-full rounded-xl bg-foreground text-sm tracking-tight text-background hover:bg-foreground/90 disabled:opacity-50";