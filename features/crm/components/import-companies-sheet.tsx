"use client";

import React, { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { importCompanies } from "../actions";

type Row = { name: string; website?: string; industry?: string; city?: string };

export function ImportCompaniesSheet({
  open,
  onOpenChange,
  orgId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  orgId: string;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setRows([]);
      setError(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }, [open]);

  function parseCSV(text: string): Row[] {
    const lines = text.trim().split(/\r?\n/);
    if (lines.length === 0) return [];
    const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const nameIdx = header.indexOf("name");
    if (nameIdx === -1) {
      setError("CSV must have a 'name' column.");
      return [];
    }
    const websiteIdx = header.indexOf("website");
    const industryIdx = header.indexOf("industry");
    const cityIdx = header.indexOf("city");

    return lines
      .slice(1)
      .map((line) => {
        const cells = line.split(",").map((c) => c.trim());
        return {
          name: cells[nameIdx] ?? "",
          website: websiteIdx >= 0 ? cells[websiteIdx] : undefined,
          industry: industryIdx >= 0 ? cells[industryIdx] : undefined,
          city: cityIdx >= 0 ? cells[cityIdx] : undefined,
        };
      })
      .filter((r) => r.name);
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setError(null);
      setRows(parseCSV(String(reader.result ?? "")));
    };
    reader.readAsText(file);
  }

  function submit() {
    setError(null);
    start(async () => {
      const res = await importCompanies(orgId, rows);
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.failed === 0) {
        onOpenChange(false);
        router.refresh();
      } else {
        setError(`${res.created} created, ${res.failed} failed. ${res.errors[0]?.error ?? ""}`);
        router.refresh();
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Import companies</DialogTitle>
          <DialogDescription>
            Header row required. Column <code className="rounded-sm bg-muted px-1 py-0.5 text-[11px]">name</code> is required;{" "}
            <code className="rounded-sm bg-muted px-1 py-0.5 text-[11px]">website</code>,{" "}
            <code className="rounded-sm bg-muted px-1 py-0.5 text-[11px]">industry</code>,{" "}
            <code className="rounded-sm bg-muted px-1 py-0.5 text-[11px]">city</code> are optional.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div>
            <Label
              htmlFor="csv-file"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-muted/30 px-4 py-6 text-sm text-muted-foreground transition hover:bg-muted/50"
            >
              <Upload className="h-4 w-4" />
              {rows.length > 0
                ? `${rows.length} row${rows.length === 1 ? "" : "s"} loaded`
                : "Choose CSV file"}
            </Label>
            <input
              ref={fileRef}
              id="csv-file"
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={onFile}
            />
          </div>

          {rows.length > 0 && (
            <Card className="max-h-32 overflow-y-auto p-2 text-xs shadow-none">
              {rows.slice(0, 5).map((r, i) => (
                <div key={i} className="border-b border-border py-1 last:border-0">
                  {r.name}
                  {r.industry ? ` · ${r.industry}` : ""}
                </div>
              ))}
              {rows.length > 5 && (
                <div className="py-1 text-muted-foreground">…and {rows.length - 5} more</div>
              )}
            </Card>
          )}

          {error && <p className="text-xs text-danger">{error}</p>}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button
            onClick={submit}
            disabled={busy || rows.length === 0}
          >
            {busy
              ? "Importing…"
              : `Import ${rows.length || ""} compan${rows.length === 1 ? "y" : "ies"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}