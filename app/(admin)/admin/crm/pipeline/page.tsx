import { requireStaff } from "@/lib/auth/require-access";
import { activeOrgCookie } from "@/lib/auth/active-org";
import {
  getDefaultPipeline,
  listDeals,
  listCompanies,
  listLostReasons,
} from "@/features/crm/queries";
import { listMembers } from "@/features/team/queries";
import { PipelinePageClient } from "@/features/crm/components/pipeline-page-client";

export default async function PipelinePage() {
  const ctx = await requireStaff("crm", "view");
  const currentOrgId = (await activeOrgCookie()) ?? ctx.staff[0].organization_id;
  const current = ctx.staff.find((s) => s.organization_id === currentOrgId) ?? ctx.staff[0];

  const pipeline = await getDefaultPipeline(current.organization_id);
  if (!pipeline) {
    return <p className="text-sm text-muted-foreground">No pipeline configured.</p>;
  }

  const [dealsResult, companiesResult, lostReasons, members] = await Promise.all([
    listDeals(current.organization_id, pipeline.pipeline_id, { limit: 500 }),
    listCompanies(current.organization_id, { limit: 500 }),
    listLostReasons(current.organization_id),
    listMembers(current.organization_id),
  ]);

  const teamMembers = members
    .filter((m) => m.status === "active")
    .map((m) => ({ id: m.user_id, name: m.full_name || m.email || "Unnamed" }));

  return (
    <PipelinePageClient
      orgId={current.organization_id}
      pipeline={pipeline}
      deals={dealsResult.deals}
      companies={companiesResult.companies.map((c) => ({ id: c.id, name: c.name }))}
      lostReasons={lostReasons}
      teamMembers={teamMembers}
    />
  );
}