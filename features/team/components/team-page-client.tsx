"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { MemberTable } from "./member-table";
import { InvitationsTable } from "./invitations-table";
import { InviteSheet } from "./invite-sheet";
import { PresetsSection } from "./presets-section";
import type { MemberRow, InvitationRow, RolePresetRow } from "../queries";

export function TeamPageClient({
  orgId,
  currentUserId,
  members,
  invitations,
  companies,
  presets,
}: {
  orgId: string;
  currentUserId: string;
  members: MemberRow[];
  invitations: InvitationRow[];
  companies: { id: string; name: string }[];
  presets: RolePresetRow[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col">
      <PageHeader
        eyebrow="Team"
        title="Team & access"
        description="Manage staff, module permissions, and pending invitations."
        actions={
          <Button variant="default" onClick={() => setOpen(true)}>
            Invite
          </Button>
        }
      />

      <div className="flex flex-col gap-8">
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold tracking-tight">Members</h2>
          <MemberTable members={members} currentUserId={currentUserId} orgId={orgId} />
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-semibold tracking-tight">Role presets</h2>
            <p className="text-xs text-muted-foreground">
              Reusable access templates. Apply a preset when inviting staff to pre-fill the access matrix.
            </p>
          </div>
          <PresetsSection orgId={orgId} presets={presets} />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold tracking-tight">Pending invitations</h2>
          <InvitationsTable invitations={invitations} />
        </section>
      </div>

      <InviteSheet
        open={open}
        onOpenChange={setOpen}
        orgId={orgId}
        companies={companies}
        presets={presets}
      />
    </div>
  );
}