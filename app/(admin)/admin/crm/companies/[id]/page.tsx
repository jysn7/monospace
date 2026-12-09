import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/require-access";
import { activeOrgCookie } from "@/lib/auth/active-org";
import {
  getCompany,
  listContacts,
  listActivities,
  listLeadSources,
  listCompanyDeals,
} from "@/features/crm/queries";
import { listMembers } from "@/features/team/queries";
import { CompanyDetailClient } from "@/features/crm/components/company-detail-client";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ctx = await requireStaff("crm", "view");
  const currentOrgId = (await activeOrgCookie()) ?? ctx.staff[0].organization_id;
  const current = ctx.staff.find((s) => s.organization_id === currentOrgId) ?? ctx.staff[0];

  const company = await getCompany(id);
  if (!company) notFound();

  const [contacts, activities, sources, members, deals] = await Promise.all([
    listContacts(id),
    listActivities(id),
    listLeadSources(current.organization_id),
    listMembers(current.organization_id),
    listCompanyDeals(id),
  ]);

  const teamMembers = members
    .filter((m) => m.status === "active")
    .map((m) => ({ id: m.user_id, name: m.full_name || m.email || "Unnamed" }));

  return (
    <CompanyDetailClient
      orgId={current.organization_id}
      company={company}
      contacts={contacts}
      activities={activities}
      sources={sources}
      teamMembers={teamMembers}
      deals={deals}
    />
  );
}