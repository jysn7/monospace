import { requireStaff } from "@/lib/auth/require-access";
import { activeOrgCookie } from "@/lib/auth/active-org";
import { listLeadSources, listLostReasons, getDefaultPipeline } from "@/features/crm/queries";
import { CrmSettingsClient } from "@/features/crm/components/crm-settings-client";

export default async function CrmSettingsPage() {
  const ctx = await requireStaff("crm", "manage");
  const currentOrgId = (await activeOrgCookie()) ?? ctx.staff[0].organization_id;
  const current = ctx.staff.find((s) => s.organization_id === currentOrgId) ?? ctx.staff[0];

  const [sources, lostReasons, pipeline] = await Promise.all([
    listLeadSources(current.organization_id),
    listLostReasons(current.organization_id),
    getDefaultPipeline(current.organization_id),
  ]);

  return (
    <CrmSettingsClient
      orgId={current.organization_id}
      sources={sources}
      lostReasons={lostReasons}
      pipeline={pipeline}
    />
  );
}