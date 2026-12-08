import React from "react";
import { requireStaff } from "@/lib/auth/require-access";
import { activeOrgCookie } from "@/lib/auth/active-org";
import { listMembers, listInvitations, listCompanies, listRolePresets } from "@/features/team/queries";
import { TeamPageClient } from "@/features/team/components/team-page-client";

export default async function TeamPage() {
  const ctx = await requireStaff("team", "manage");
  const currentOrgId = (await activeOrgCookie()) ?? ctx.staff[0].organization_id;
  const current = ctx.staff.find((s) => s.organization_id === currentOrgId) ?? ctx.staff[0];

  const [members, invitations, companies, presets] = await Promise.all([
    listMembers(current.organization_id),
    listInvitations(current.organization_id),
    listCompanies(current.organization_id),
    listRolePresets(current.organization_id),
  ]);

  return (
    <TeamPageClient
      orgId={current.organization_id}
      currentUserId={ctx.userId}
      members={members}
      invitations={invitations}
      companies={companies}
      presets={presets}
    />
  );
}