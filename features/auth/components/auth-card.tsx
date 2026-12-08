// src/features/auth/components/auth-card.tsx
import React from "react";

export function AuthCard({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-6">
      <div aria-hidden="true" className="h-1 w-10 rounded-full bg-linear-to-r from-sun via-berry to-grape" />
      <div className="w-full">{children}</div>
      {footer && (
        <p className="text-center text-xs text-muted-foreground">{footer}</p>
      )}
    </div>
  );
}

export const linkClass =
  "rounded-sm text-foreground underline underline-offset-4 decoration-berry/40 outline-none transition hover:text-berry hover:decoration-berry focus-visible:ring-2 focus-visible:ring-berry/50";