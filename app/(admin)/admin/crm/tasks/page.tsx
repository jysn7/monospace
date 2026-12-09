import { requireStaff } from "@/lib/auth/require-access";
import { activeOrgCookie } from "@/lib/auth/active-org";
import {
  listMyTasks,
  listTasks,
  listOverdueTasks,
  listCompanies,
  listDeals,
  getDefaultPipeline,
} from "@/features/crm/queries";
import { listMembers } from "@/features/team/queries";
import { TasksPageClient } from "@/features/crm/components/tasks-page-client";

export default async function TasksPage() {
  const ctx = await requireStaff("crm", "view");
  const currentOrgId = (await activeOrgCookie()) ?? ctx.staff[0].organization_id;
  const current = ctx.staff.find((s) => s.organization_id === currentOrgId) ?? ctx.staff[0];

  const pipeline = await getDefaultPipeline(current.organization_id);

  const [all, mine, overdue, companiesResult, members, dealsResult] = await Promise.all([
    listTasks(current.organization_id),
    listMyTasks(current.organization_id),
    listOverdueTasks(current.organization_id),
    listCompanies(current.organization_id, { limit: 200 }),
    listMembers(current.organization_id),
    pipeline
      ? listDeals(current.organization_id, pipeline.pipeline_id, { limit: 500 })
      : Promise.resolve({ deals: [], total: 0 }),
  ]);

  const teamMembers = members
    .filter((m) => m.status === "active")
    .map((m) => ({ id: m.user_id, name: m.full_name || m.email || "Unnamed" }));

  return (
    <TasksPageClient
      orgId={current.organization_id}
      all={all}
      mine={mine}
      overdue={overdue}
      companies={companiesResult.companies.map((c) => ({ id: c.id, name: c.name }))}
      deals={dealsResult.deals.map((d) => ({ id: d.id, title: d.title, company_name: d.company_name }))}
      teamMembers={teamMembers}
    />
  );
}