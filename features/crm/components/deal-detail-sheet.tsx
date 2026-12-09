"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/data/status-badge";
import { useHasAccess } from "@/lib/auth/context-provider";
import { updateDeal, addDealItem, deleteDealItem, fetchDeal } from "../actions";
import type { DealDetail } from "../queries";

const ring = "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";

export function DealDetailSheet({
  open,
  onOpenChange,
  deal,
  onDealChanged,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  deal: DealDetail | null;
  onDealChanged?: () => void;
}) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [itemBusy, startItem] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  const [title, setTitle] = useState("");
  const [onceOff, setOnceOff] = useState("");
  const [monthly, setMonthly] = useState("");
  const [expectedClose, setExpectedClose] = useState("");

  const [itemDesc, setItemDesc] = useState("");
  const [itemQty, setItemQty] = useState("1");
  const [itemUnit, setItemUnit] = useState("");

  const canEdit = useHasAccess("crm", "edit");

  useEffect(() => {
    if (open && deal) {
      setTitle(deal.title);
      setOnceOff((deal.value_once_off_cents / 100).toString());
      setMonthly((deal.value_monthly_cents / 100).toString());
      setExpectedClose(deal.expected_close_date ?? "");
      setEditing(false);
      setError(null);
    }
  }, [open, deal]);

  function save() {
    if (!deal) return;
    setError(null);
    start(async () => {
      const { error } = await updateDeal({
        dealId: deal.id,
        title,
        valueOnceOffCents: Math.round(parseFloat(onceOff || "0") * 100),
        valueMonthlyCents: Math.round(parseFloat(monthly || "0") * 100),
        expectedCloseDate: expectedClose || null,
        ownerUserId: deal.owner_user_id,
      });
      if (error) { setError(error); return; }
      setEditing(false);
      router.refresh();
      onDealChanged?.();
    });
  }

  function addItem() {
    if (!deal) return;
    setError(null);
    startItem(async () => {
      const { error } = await addDealItem({
        dealId: deal.id,
        description: itemDesc,
        qty: parseFloat(itemQty || "1"),
        unitAmountCents: Math.round(parseFloat(itemUnit || "0") * 100),
      });
      if (error) { setError(error); return; }
      setItemDesc("");
      setItemQty("1");
      setItemUnit("");
      router.refresh();
      onDealChanged?.();
    });
  }

  function removeItem(itemId: string) {
    if (!deal) return;
    if (!confirm("Delete this item?")) return;
    setError(null);
    startItem(async () => {
      const { error } = await deleteDealItem({ itemId });
      if (error) { setError(error); return; }
      router.refresh();
      onDealChanged?.();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="truncate">{deal?.title ?? "Deal"}</DialogTitle>
        </DialogHeader>

        {error && <p className="text-xs text-danger">{error}</p>}

        {deal && !editing && (
          <div className="flex flex-col gap-4">
            <div className="grid gap-2 text-sm">
              <DetailRow label="Company" value={deal.company_name} />
              <DetailRow label="Stage" value={deal.stage_name} />
              <DetailRow label="Status" node={<StatusBadge status={deal.status} />} />
              {deal.lost_reason_name && <DetailRow label="Lost reason" value={deal.lost_reason_name} />}
              <DetailRow label="Once-off" value={formatCents(deal.value_once_off_cents, deal.currency)} />
              <DetailRow label="Monthly" value={formatCents(deal.value_monthly_cents, deal.currency)} />
              <DetailRow label="Expected close" value={deal.expected_close_date ?? "—"} />
              <DetailRow label="Owner" value={deal.owner_name ?? "—"} />
            </div>

            {deal.items.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Items</span>
                <div className="overflow-hidden rounded-md border border-border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-3 py-1.5 text-left">Description</th>
                        <th className="px-3 py-1.5 text-right">Qty</th>
                        <th className="px-3 py-1.5 text-right">Unit</th>
                        <th className="px-3 py-1.5 text-right">Total</th>
                        {canEdit && <th className="w-8" />}
                      </tr>
                    </thead>
                    <tbody>
                      {deal.items.map((it) => (
                        <tr key={it.id} className="border-t border-border">
                          <td className="px-3 py-1.5">{it.description}</td>
                          <td className="px-3 py-1.5 text-right tabular-nums">{it.qty}</td>
                          <td className="px-3 py-1.5 text-right tabular-nums">
                            {formatCents(it.unit_amount_cents, deal.currency)}
                          </td>
                          <td className="px-3 py-1.5 text-right tabular-nums">
                            {formatCents(it.line_subtotal_cents, deal.currency)}
                          </td>
                          {canEdit && (
                            <td className="px-3 py-1.5 text-right">
                              <button
                                onClick={() => removeItem(it.id)}
                                disabled={itemBusy}
                                aria-label="Delete item"
                                className="rounded-sm p-1 text-muted-foreground transition hover:bg-danger-soft hover:text-danger"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {canEdit && (
              <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/20 p-3">
                <span className="text-xs font-medium text-muted-foreground">Add item</span>
                <Input
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  placeholder="Description"
                  className={`h-8 text-sm ${ring}`}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    min="0"
                    step="any"
                    value={itemQty}
                    onChange={(e) => setItemQty(e.target.value)}
                    placeholder="Qty"
                    className={`h-8 text-sm ${ring}`}
                  />
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={itemUnit}
                    onChange={(e) => setItemUnit(e.target.value)}
                    placeholder="Unit (ZAR)"
                    className={`h-8 text-sm ${ring}`}
                  />
                </div>
                <Button
                  size="sm"
                  onClick={addItem}
                  disabled={itemBusy || !itemDesc.trim()}
                  className="gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {itemBusy ? "Adding…" : "Add item"}
                </Button>
              </div>
            )}

            {canEdit && (
              <Button variant="outline" onClick={() => setEditing(true)} className="w-full">
                Edit deal
              </Button>
            )}

            {deal.history.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  History
                </span>
                {deal.history.map((h) => (
                  <div
                    key={h.id}
                    className="rounded-md border border-border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground"
                  >
                    moved at {new Date(h.changed_at).toLocaleDateString("en-ZA")}
                    {h.changed_by_name && ` by ${h.changed_by_name}`}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {deal && editing && (
          <div className="flex flex-col gap-3">
            <div>
              <Label htmlFor="dd-title">Title</Label>
              <Input
                id="dd-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={`mt-1 h-9 ${ring}`}
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <Label htmlFor="dd-once">Once-off (ZAR)</Label>
                <Input
                  id="dd-once"
                  type="number"
                  min="0"
                  step="0.01"
                  value={onceOff}
                  onChange={(e) => setOnceOff(e.target.value)}
                  className={`mt-1 h-9 ${ring}`}
                />
              </div>
              <div>
                <Label htmlFor="dd-monthly">Monthly (ZAR)</Label>
                <Input
                  id="dd-monthly"
                  type="number"
                  min="0"
                  step="0.01"
                  value={monthly}
                  onChange={(e) => setMonthly(e.target.value)}
                  className={`mt-1 h-9 ${ring}`}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="dd-date">Expected close</Label>
              <Input
                id="dd-date"
                type="date"
                value={expectedClose}
                onChange={(e) => setExpectedClose(e.target.value)}
                className={`mt-1 h-9 ${ring}`}
              />
            </div>
          </div>
        )}

        <DialogFooter>
          {editing ? (
            <>
              <Button variant="outline" onClick={() => setEditing(false)} disabled={busy}>
                Cancel
              </Button>
              <Button onClick={save} disabled={busy || !title.trim()}>
                {busy ? "Saving…" : "Save"}
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DetailRow({
  label,
  value,
  node,
}: {
  label: string;
  value?: string | null;
  node?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      {node ?? <span className="text-sm">{value ?? "—"}</span>}
    </div>
  );
}

function formatCents(cents: number, currency: string) {
  return new Intl.NumberFormat("en-ZA", { style: "currency", currency }).format(cents / 100);
}