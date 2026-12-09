import { requireStaff } from "@/lib/auth/require-access";
import { activeOrgCookie } from "@/lib/auth/active-org";
import { listAllContacts, listCompanies } from "@/features/crm/queries";
import { ContactsPageClient } from "@/features/crm/components/contacts-page-client";

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string; company?: string; primary?: string;
    sort?: string; dir?: string; page?: string;
  }>;
}) {
  const params = await searchParams;
  const ctx = await requireStaff("crm", "view");
  const currentOrgId = (await activeOrgCookie()) ?? ctx.staff[0].organization_id;
  const current = ctx.staff.find((s) => s.organization_id === currentOrgId) ?? ctx.staff[0];

  const page = Math.max(parseInt(params.page ?? "1", 10) || 1, 1);
  const pageSize = 50;
  const offset = (page - 1) * pageSize;

  const [result, companiesResult] = await Promise.all([
    listAllContacts(current.organization_id, {
      search: params.q,
      companyId: params.company ?? null,
      primaryOnly: params.primary === "1",
      sort: (params.sort as "name" | "company" | "created_at") ?? "created_at",
      dir: (params.dir as "asc" | "desc") ?? "desc",
      limit: pageSize,
      offset,
    }),
    listCompanies(current.organization_id, { limit: 500 }),
  ]);

  return (
    <ContactsPageClient
      contacts={result.contacts}
      total={result.total}
      page={page}
      pageSize={pageSize}
      companies={companiesResult.companies.map((c) => ({ id: c.id, name: c.name }))}
      filters={{
        search: params.q ?? "",
        company: params.company ?? "",
        primary: params.primary === "1",
        sort: params.sort ?? "created_at",
        dir: params.dir ?? "desc",
      }}
    />
  );
}