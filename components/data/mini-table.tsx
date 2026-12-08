// Small read-only table for dashboard widgets. Your TanStack data-table stays for full list pages.
import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type MiniColumn<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  align?: "left" | "right";
};

export function MiniTable<T>({
  columns,
  rows,
  getKey,
  empty = "Nothing here yet.",
}: {
  columns: MiniColumn<T>[];
  rows: T[];
  getKey: (row: T) => string;
  empty?: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-border bg-background px-4 py-8">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-linear-to-br from-sun via-berry to-grape" />
        <p className="text-center text-sm text-muted-foreground">{empty}</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border hover:bg-transparent">
          {columns.map((c) => (
            <TableHead
              key={c.key}
              className={cn("h-8 text-xs font-medium text-muted-foreground", c.align === "right" && "text-right")}
            >
              {c.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={getKey(row)} className="border-border hover:bg-muted/50">
            {columns.map((c) => (
              <TableCell key={c.key} className={cn("py-3 text-sm", c.align === "right" && "text-right tabular-nums")}>
                {c.render(row)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}