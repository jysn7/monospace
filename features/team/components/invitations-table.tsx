"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { revokeInvite } from "../actions";
import type { InvitationRow } from "../queries";

export function InvitationsTable({ invitations }: { invitations: InvitationRow[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  if (invitations.length === 0) {
    return <p className="text-sm text-muted-foreground">No pending invitations.</p>;
  }

  return (
    <div className="overflow-hidden rounded-md border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="px-4 py-2 text-left">Email</th>
            <th className="px-4 py-2 text-left">Kind</th>
            <th className="px-4 py-2 text-left">Details</th>
            <th className="px-4 py-2 text-left">Status</th>
            <th className="px-4 py-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {invitations.map((i) => (
            <tr key={i.id} className="border-t border-border">
              <td className="px-4 py-2.5">{i.email}</td>
              <td className="px-4 py-2.5 capitalize">{i.kind}</td>
              <td className="px-4 py-2.5 text-xs text-muted-foreground">
                {i.kind === "staff" ? i.role : i.company_name ?? "—"}
              </td>
              <td className="px-4 py-2.5">
                <span className="rounded-sm border border-border bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                  {i.status}
                </span>
              </td>
              <td className="px-4 py-2.5 text-right">
                {i.status === "pending" && (
                  <button
                    disabled={pending}
                    onClick={() => start(async () => {
                      await revokeInvite(i.id);
                      router.refresh();
                    })}
                    className="rounded-sm border border-border px-1.5 py-0.5 text-xs hover:bg-muted"
                  >
                    Revoke
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}