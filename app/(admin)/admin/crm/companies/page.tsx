import { requireStaff } from "@/lib/auth/require-access";
import { activeOrgCookie } from "@/lib/auth/active-org";
import { listCompanies, listLeadSources } from "@/features/crm/queries";
import { listMembers } from "@/features/team/queries";
import { CompaniesPageClient } from "@/features/crm/components/companies-page-client";

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string; stage?: string; owner?: string; source?: string;
    sort?: string; dir?: string; page?: string;
  }>;
}) {
  const params = await searchParams;
  const ctx = await requireStaff("crm", "view");
  const currentOrgId = (await activeOrgCookie()) ?? ctx.staff[0].organization_id;
  const current = ctx.staff.find((s) => s.organization_id === currentOrgId) ?? ctx.staff[0];

  const page = Math.max(parseInt(params.page ?? "1", 10) || 1, 1);
  const limit = 50;
  const offset = (page - 1) * limit;

  const [result, sources, members] = await Promise.all([
    listCompanies(current.organization_id, {
      search: params.q,
      stage: params.stage ?? null,
      ownerUserId: params.owner ?? null,
      sourceId: params.source ?? null,
      sort: (params.sort as any) ?? "created_at",
      dir: (params.dir as any) ?? "desc",
      limit, offset,
    }),
    listLeadSources(current.organization_id),
    listMembers(current.organization_id),
  ]);

  const teamMembers = members
    .filter((m) => m.status === "active")
    .map((m) => ({ id: m.user_id, name: m.full_name || m.email || "Unnamed" }));

  return (
    <CompaniesPageClient
      orgId={current.organization_id}
      companies={result.companies}
      total={result.total}
      page={page}
      pageSize={limit}
      sources={sources}
      teamMembers={teamMembers}
      filters={{
        search: params.q ?? "",
        stage: params.stage ?? "",
        owner: params.owner ?? "",
        source: params.source ?? "",
        sort: params.sort ?? "created_at",
        dir: params.dir ?? "desc",
      }}
    />
  );
}