"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setMemberRole, setMemberStatus } from "../actions";
import type { MemberRow } from "../queries";

export function MemberTable({
  members,
  currentUserId,
  orgId,
}: {
  members: MemberRow[];
  currentUserId: string;
  orgId: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div className="overflow-hidden rounded-md border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="px-4 py-2 text-left">Member</th>
            <th className="px-4 py-2 text-left">Role</th>
            <th className="px-4 py-2 text-left">Status</th>
            <th className="px-4 py-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {members.map((m) => {
            const self = m.user_id === currentUserId;
            return (
              <tr key={m.membership_id} className="border-t border-border">
                <td className="px-4 py-2.5">
                  <div className="font-medium">{m.full_name || "Unnamed"}</div>
                  <div className="text-xs text-muted-foreground">{m.email ?? "—"}</div>
                </td>
                <td className="px-4 py-2.5 capitalize">{m.role}</td>
                <td className="px-4 py-2.5">
                  <span className={`rounded-sm border px-1.5 py-0.5 text-[10px] uppercase tracking-wider ${
                    m.status === "active"
                      ? "border-success/30 bg-success-soft text-success"
                      : "border-border bg-muted text-muted-foreground"
                  }`}>{m.status}</span>
                </td>
                <td className="px-4 py-2.5 text-right">
                  {!self && m.role !== "owner" && (
                    <div className="flex justify-end gap-2">
                      <select
                        disabled={pending}
                        value={m.role}
                        onChange={(e) => start(async () => {
                          await setMemberRole({ membershipId: m.membership_id, role: e.target.value as MemberRow["role"] });
                          router.refresh();
                        })}
                        className="h-7 rounded-sm border border-border bg-background px-1.5 text-xs"
                      >
                        <option value="staff">Staff</option>
                        <option value="admin">Admin</option>
                        <option value="owner">Owner</option>
                      </select>
                      <button
                        disabled={pending}
                        onClick={() => start(async () => {
                          await setMemberStatus({
                            membershipId: m.membership_id,
                            status: m.status === "active" ? "disabled" : "active",
                          });
                          router.refresh();
                        })}
                        className="rounded-sm border border-border px-1.5 py-0.5 text-xs hover:bg-muted"
                      >
                        {m.status === "active" ? "Disable" : "Enable"}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}