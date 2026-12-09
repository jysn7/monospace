import "server-only";
import { createClient } from "@/utils/supabase/server";

// ---------- Types ----------

export type CompanyRow = {
  id: string;
  name: string;
  website: string | null;
  industry: string | null;
  city: string | null;
  lifecycle_stage: "lead" | "prospect" | "client" | "churned" | "lost";
  source_id: string | null;
  source_name: string | null;
  owner_user_id: string | null;
  owner_name: string | null;
  created_at: string;
};

export type CompanyDetail = CompanyRow & { notes: string | null };

export type CompanyListResult = {
  companies: CompanyRow[];
  total: number;
};

export type ContactRow = {
  id: string;
  company_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  job_title: string | null;
  is_primary: boolean;
};

export type GlobalContactRow = ContactRow & {
  company_name: string;
  created_at: string;
};

export type ContactListResult = {
  contacts: GlobalContactRow[];
  total: number;
};

export type DealRow = {
  id: string;
  company_id: string;
  company_name: string;
  stage_id: string;
  stage_name: string;
  title: string;
  value_once_off_cents: number;
  value_monthly_cents: number;
  currency: string;
  expected_close_date: string | null;
  status: "open" | "won" | "lost";
  owner_user_id: string | null;
  owner_name: string | null;
};

export type DealListResult = {
  deals: DealRow[];
  total: number;
};

export type DealItemRow = {
  id: string;
  description: string;
  qty: number;
  unit_amount_cents: number;
  line_subtotal_cents: number;
  sort_order: number;
};

export type DealDetail = {
  id: string;
  title: string;
  company_id: string;
  company_name: string;
  stage_id: string;
  stage_name: string;
  pipeline_id: string;
  value_once_off_cents: number;
  value_monthly_cents: number;
  currency: string;
  expected_close_date: string | null;
  status: "open" | "won" | "lost";
  lost_reason_id: string | null;
  lost_reason_name: string | null;
  owner_user_id: string | null;
  owner_name: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
  items: {
    id: string;
    description: string;
    qty: number;
    unit_amount_cents: number;
    line_subtotal_cents: number;
    sort_order: number;
  }[];
  history: {
    id: string;
    from_stage_id: string | null;
    to_stage_id: string;
    changed_by_name: string | null;
    changed_at: string;
  }[];
};

export type CompanyDealRow = {
  id: string;
  title: string;
  stage_name: string;
  status: "open" | "won" | "lost";
  value_once_off_cents: number;
  value_monthly_cents: number;
  currency: string;
  expected_close_date: string | null;
  owner_name: string | null;
  created_at: string;
};

export type PipelineStage = {
  id: string;
  name: string;
  sort_order: number;
  probability_pct: number;
  is_won: boolean;
  is_lost: boolean;
};

export type ActivityRow = {
  id: string;
  type: "note" | "call" | "email" | "whatsapp" | "meeting" | "audit_sent";
  body: string | null;
  occurred_at: string;
  user_name: string | null;
};

export type ActivityFeedRow = {
  id: string;
  type: "note" | "call" | "email" | "whatsapp" | "meeting" | "audit_sent";
  body: string | null;
  occurred_at: string;
  user_id: string | null;
  user_name: string | null;
  company_id: string | null;
  company_name: string | null;
  deal_id: string | null;
  deal_title: string | null;
  contact_id: string | null;
  contact_name: string | null;
};

export type TaskRow = {
  id: string;
  title: string;
  due_at: string | null;
  completed_at: string | null;
  assignee_name: string | null;
  company_id: string | null;
  company_name: string | null;
  deal_id: string | null;
  created_at: string;
};

export type TaskDetail = {
  id: string;
  title: string;
  due_at: string | null;
  completed_at: string | null;
  assignee_id: string | null;
  assignee_name: string | null;
  company_id: string | null;
  company_name: string | null;
  deal_id: string | null;
  deal_title: string | null;
  created_at: string;
};

export type LeadSource = { id: string; name: string };
export type LostReason = { id: string; name: string };

export type SubmissionRow = {
  id: string;
  form_key: string;
  payload: Record<string, unknown>;
  consent_snapshot: Record<string, unknown>;
  status: "new" | "converted" | "spam";
  converted_company_id: string | null;
  created_at: string;
};

// ---------- Companies ----------

export async function listCompanies(
  orgId: string,
  opts: {
    search?: string;
    stage?: string | null;
    ownerUserId?: string | null;
    sourceId?: string | null;
    sort?: "name" | "created_at" | "stage";
    dir?: "asc" | "desc";
    limit?: number;
    offset?: number;
  } = {},
): Promise<CompanyListResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_companies", {
    p_org: orgId,
    p_search: opts.search || undefined,
    p_stage: (opts.stage ?? undefined) as any,
    p_owner: opts.ownerUserId ?? undefined,
    p_source: opts.sourceId ?? undefined,
    p_sort: opts.sort ?? "created_at",
    p_dir: opts.dir ?? "desc",
    p_limit: opts.limit ?? 50,
    p_offset: opts.offset ?? 0,
  });
  if (error) throw new Error(`list_companies: ${error.message}`);
  const rows = (data ?? []) as (CompanyRow & { total_count: number })[];
  const total = rows[0]?.total_count ?? 0;
  return {
    companies: rows.map(({ total_count, ...r }) => r),
    total: Number(total),
  };
}

export async function getCompany(companyId: string): Promise<CompanyDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_company", { p_company: companyId });
  if (error) throw new Error(`get_company: ${error.message}`);
  return (data ?? null) as CompanyDetail | null;
}

export async function listCompanyDeals(companyId: string): Promise<CompanyDealRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_company_deals", { p_company: companyId });
  if (error) throw new Error(`list_company_deals: ${error.message}`);
  return (data ?? []) as CompanyDealRow[];
}

// ---------- Contacts ----------

export async function listContacts(companyId: string): Promise<ContactRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_contacts", { p_company: companyId });
  if (error) throw new Error(`list_contacts: ${error.message}`);
  return (data ?? []) as ContactRow[];
}

export async function listAllContacts(
  orgId: string,
  opts: {
    search?: string;
    companyId?: string | null;
    primaryOnly?: boolean;
    sort?: "name" | "company" | "created_at";
    dir?: "asc" | "desc";
    limit?: number;
    offset?: number;
  } = {},
): Promise<ContactListResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_all_contacts", {
    p_org: orgId,
    p_search: opts.search || undefined,
    p_company: opts.companyId ?? undefined,
    p_primary_only: opts.primaryOnly ?? false,
    p_sort: opts.sort ?? "created_at",
    p_dir: opts.dir ?? "desc",
    p_limit: opts.limit ?? 50,
    p_offset: opts.offset ?? 0,
  });
  if (error) throw new Error(`list_all_contacts: ${error.message}`);
  const rows = (data ?? []) as (GlobalContactRow & { total_count: number })[];
  const total = rows[0]?.total_count ?? 0;
  return {
    contacts: rows.map(({ total_count, ...r }) => r),
    total: Number(total),
  };
}

// ---------- Deals ----------

export async function getDefaultPipeline(orgId: string): Promise<{
  pipeline_id: string;
  pipeline_name: string;
  stages: PipelineStage[];
} | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_default_pipeline", { p_org: orgId });
  if (error) throw new Error(`get_default_pipeline: ${error.message}`);
  const rows = (data ?? []) as { pipeline_id: string; pipeline_name: string; stages: PipelineStage[] }[];
  return rows[0] ?? null;
}

export async function listDeals(
  orgId: string,
  pipelineId: string,
  opts: {
    search?: string;
    ownerUserId?: string | null;
    status?: "open" | "won" | "lost" | null;
    sort?: "title" | "value" | "expected_close" | "created_at";
    dir?: "asc" | "desc";
    limit?: number;
    offset?: number;
  } = {},
): Promise<DealListResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_deals", {
    p_org: orgId,
    p_pipeline: pipelineId,
    p_search: opts.search || undefined,
    p_owner: opts.ownerUserId ?? undefined,
    p_status: (opts.status ?? undefined) as any,
    p_sort: opts.sort ?? "created_at",
    p_dir: opts.dir ?? "desc",
    p_limit: opts.limit ?? 100,
    p_offset: opts.offset ?? 0,
  });
  if (error) throw new Error(`list_deals: ${error.message}`);
  const rows = (data ?? []) as (DealRow & { total_count: number })[];
  const total = rows[0]?.total_count ?? 0;
  return {
    deals: rows.map(({ total_count, ...r }) => r),
    total: Number(total),
  };
}

export async function getDeal(dealId: string): Promise<DealDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_deal", { p_deal: dealId });
  if (error) throw new Error(`get_deal: ${error.message}`);
  return (data ?? null) as DealDetail | null;
}

export async function listDealItems(dealId: string): Promise<DealItemRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_deal_items", { p_deal: dealId });
  if (error) throw new Error(`list_deal_items: ${error.message}`);
  return (data ?? []) as DealItemRow[];
}

// ---------- Activities ----------

export async function listActivities(companyId: string): Promise<ActivityRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_company_activities", { p_company: companyId });
  if (error) throw new Error(`list_company_activities: ${error.message}`);
  return (data ?? []) as ActivityRow[];
}

export async function listActivityFeed(
  orgId: string,
  opts: {
    type?: string | null;
    userId?: string | null;
    companyId?: string | null;
    dealId?: string | null;
    limit?: number;
    offset?: number;
  } = {},
): Promise<ActivityFeedRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_activities", {
    p_org: orgId,
    p_type: (opts.type ?? undefined) as any,
    p_user: opts.userId ?? undefined,
    p_company: opts.companyId ?? undefined,
    p_deal: opts.dealId ?? undefined,
    p_limit: opts.limit ?? 100,
    p_offset: opts.offset ?? 0,
  });
  if (error) throw new Error(`list_activities: ${error.message}`);
  return (data ?? []) as ActivityFeedRow[];
}

// ---------- Tasks ----------

export async function listTasks(orgId: string): Promise<TaskRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_tasks", { p_org: orgId });
  if (error) throw new Error(`list_tasks: ${error.message}`);
  return (data ?? []) as TaskRow[];
}

export async function listMyTasks(orgId: string): Promise<TaskRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_my_tasks", { p_org: orgId });
  if (error) throw new Error(`list_my_tasks: ${error.message}`);
  return (data ?? []) as TaskRow[];
}

export async function listOverdueTasks(orgId: string): Promise<TaskRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_overdue_tasks", { p_org: orgId });
  if (error) throw new Error(`list_overdue_tasks: ${error.message}`);
  return (data ?? []) as TaskRow[];
}

// ---------- Settings ----------

export async function listLeadSources(orgId: string): Promise<LeadSource[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_lead_sources", { p_org: orgId });
  if (error) throw new Error(`list_lead_sources: ${error.message}`);
  return (data ?? []) as LeadSource[];
}

export async function listLostReasons(orgId: string): Promise<LostReason[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_lost_reasons", { p_org: orgId });
  if (error) throw new Error(`list_lost_reasons: ${error.message}`);
  return (data ?? []) as LostReason[];
}

// ---------- Inbox ----------
export type SubmissionListResult = {
  submissions: SubmissionRow[];
  total: number;
};

export async function listFormSubmissions(
  orgId: string,
  opts: {
    formKey?: string | null;
    status?: "new" | "converted" | "spam" | null;
    limit?: number;
    offset?: number;
  } = {},
): Promise<SubmissionListResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_form_submissions", {
    p_org: orgId,
    p_form_key: opts.formKey ?? undefined,
    p_status: opts.status ?? undefined,
    p_limit: opts.limit ?? 50,
    p_offset: opts.offset ?? 0,
  });
  if (error) throw new Error(`list_form_submissions: ${error.message}`);
  const rows = (data ?? []) as (SubmissionRow & { total_count: number })[];
  const total = rows[0]?.total_count ?? 0;
  return {
    submissions: rows.map(({ total_count, ...r }) => r),
    total: Number(total),
  };
}

// ---------- Stats ----------

export async function getCrmStats(orgId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("crm_stats", { p_org: orgId });
  if (error) throw new Error(`crm_stats: ${error.message}`);
  return data as {
    companies: number;
    deals_open: number;
    deals_won_value: number;
    tasks_open: number;
  } | null;
}