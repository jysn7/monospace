"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PresetSheet } from "./preset-sheet";
import { dot, label } from "./module-access";
import { deleteRolePreset } from "../actions";
import type { RolePresetRow } from "../queries";

export function PresetsSection({ orgId, presets }: { orgId: string; presets: RolePresetRow[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<RolePresetRow | null>(null);
  const [pending, start] = useTransition();

  function openSheet(preset: RolePresetRow | null) {
    setEditing(preset);
    setOpen(true);
  }

  function onDelete(p: RolePresetRow) {
    if (!confirm(`Delete preset "${p.name}"?`)) return;
    start(async () => {
      const { error } = await deleteRolePreset({ presetId: p.id });
      if (error) { alert(error); return; }
      router.refresh();
    });
  }

  return (
    <>
      <div className="flex flex-col items-start gap-3">
        {presets.length === 0 ? (
          <div className="flex w-full flex-col items-center gap-2 rounded-lg border border-dashed border-border bg-card px-4 py-8">
            <span aria-hidden="true" className={dot} />
            <p className="text-center text-sm text-muted-foreground">
              No presets yet. Create one to speed up staff invites.
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 text-left font-medium">Name</th>
                  <th className="px-4 py-2.5 text-left font-medium">Role</th>
                  <th className="px-4 py-2.5 text-left font-medium">Access</th>
                  <th className="px-4 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {presets.map((p) => {
                  const granted = Object.entries(p.access).filter(([, v]) => v !== "none");
                  return (
                    <tr key={p.id} className="border-t border-border hover:bg-muted/50">
                      <td className="px-4 py-3 font-medium">{p.name}</td>
                      <td className="px-4 py-3 capitalize">{p.role}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {granted.length === 0 && <span className="text-muted-foreground">—</span>}
                          {granted.map(([k, v]) => (
                            <span
                              key={k}
                              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-border bg-background px-1.5 py-0.5 text-[11px]"
                            >
                              <span aria-hidden="true" className={dot} />
                              {label(k)}
                              <span className="text-muted-foreground">{v}</span>
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openSheet(p)}
                            disabled={pending}
                            className="rounded-md border border-border bg-background px-2 py-1 text-xs hover:bg-muted disabled:opacity-50"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => onDelete(p)}
                            disabled={pending}
                            aria-label={`Delete ${p.name}`}
                            className="rounded-md border border-border bg-background px-2 py-1 text-danger hover:bg-danger-soft disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Button onClick={() => openSheet(null)} variant="secondary" >
          <Plus className="h-3.5 w-3.5" />
          New preset
        </Button>
      </div>

      <PresetSheet open={open} onOpenChange={setOpen} orgId={orgId} preset={editing} />
    </>
  );
}