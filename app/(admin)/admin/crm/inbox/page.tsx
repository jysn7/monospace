import { requireStaff } from "@/lib/auth/require-access";
import { activeOrgCookie } from "@/lib/auth/active-org";
import { listFormSubmissions } from "@/features/crm/queries";
import { InboxPageClient } from "@/features/crm/components/inbox-page-client";

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ form?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const ctx = await requireStaff("crm", "view");
  const currentOrgId = (await activeOrgCookie()) ?? ctx.staff[0].organization_id;
  const current = ctx.staff.find((s) => s.organization_id === currentOrgId) ?? ctx.staff[0];

  const page = Math.max(parseInt(params.page ?? "1", 10) || 1, 1);
  const pageSize = 50;
  const offset = (page - 1) * pageSize;

  const status = params.status as "new" | "converted" | "spam" | undefined;

  const result = await listFormSubmissions(current.organization_id, {
    formKey: params.form ?? null,
    status: status ?? "new",
    limit: pageSize,
    offset,
  });

  // Fetch distinct form keys for the filter — one RPC or reuse the list
  const formKeys = Array.from(
    new Set((result.submissions ?? []).map((s) => s.form_key))
  );

  return (
    <InboxPageClient
      submissions={result.submissions}
      total={result.total}
      page={page}
      pageSize={pageSize}
      formKeys={formKeys}
      filters={{
        form: params.form ?? "",
        status: params.status ?? "new",
      }}
    />
  );
}