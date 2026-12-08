import React from "react";
import { formatMoney } from "@/lib/format";

export function Money({ cents, currency = "ZAR", className = "" }: { cents: number; currency?: string; className?: string }) {
  return <span className={`tabular-nums ${className}`}>{formatMoney(cents, currency)}</span>;
}