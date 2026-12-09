import { requireStaff } from "@/lib/auth/require-access";
import { activeOrgCookie } from "@/lib/auth/active-org";
import { listActivityFeed, listCompanies } from "@/features/crm/queries";
import { listMembers } from "@/features/team/queries";
import { ActivitiesPageClient } from "@/features/crm/components/activities-page-client";

export default async function ActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; user?: string; company?: string; page?: string }>;
}) {
  const params = await searchParams;
  const ctx = await requireStaff("crm", "view");
  const currentOrgId = (await activeOrgCookie()) ?? ctx.staff[0].organization_id;
  const current = ctx.staff.find((s) => s.organization_id === currentOrgId) ?? ctx.staff[0];

  const page = Math.max(parseInt(params.page ?? "1", 10) || 1, 1);
  const pageSize = 50;
  const offset = (page - 1) * pageSize;

  const [activities, companiesResult, members] = await Promise.all([
    listActivityFeed(current.organization_id, {
      type: params.type ?? null,
      userId: params.user ?? null,
      companyId: params.company ?? null,
      limit: pageSize,
      offset,
    }),
    listCompanies(current.organization_id, { limit: 500 }),
    listMembers(current.organization_id),
  ]);

  const teamMembers = members
    .filter((m) => m.status === "active")
    .map((m) => ({ id: m.user_id, name: m.full_name || m.email || "Unnamed" }));

  return (
    <ActivitiesPageClient
      activities={activities}
      companies={companiesResult.companies.map((c) => ({ id: c.id, name: c.name }))}
      teamMembers={teamMembers}
      page={page}
      pageSize={pageSize}
      filters={{ type: params.type ?? "", user: params.user ?? "", company: params.company ?? "" }}
    />
  );
}