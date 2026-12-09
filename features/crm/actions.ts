"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import {
  createCompanySchema, updateCompanySchema, deleteCompanySchema,
  contactSchema, updateContactSchema, deleteContactSchema,
  createDealSchema, moveDealSchema, deleteDealSchema, updateDealSchema,
  createActivitySchema, createTaskSchema, toggleTaskSchema, deleteTaskSchema,
  updateTaskSchema,
  createActivityFullSchema,
  deleteDealItemSchema,
  addDealItemSchema
} from "./schemas";
import type { DealDetail, TaskDetail } from "./queries";

const firstError = (err: { issues: { message: string }[] }) =>
  err.issues[0]?.message ?? "Invalid input";

export async function createCompany(input: unknown) {
  const parsed = createCompanySchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_company", {
    p_org: parsed.data.orgId,
    p_name: parsed.data.name,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/companies");
  return { error: null, companyId: data as string };
}

export async function updateCompany(input: unknown) {
  const parsed = updateCompanySchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_company", {
    p_company: parsed.data.companyId,
    p_name: parsed.data.name,
    p_website: parsed.data.website || undefined,
    p_industry: parsed.data.industry || undefined,
    p_city: parsed.data.city || undefined,
    p_lifecycle: parsed.data.lifecycle,
    p_source_id: parsed.data.sourceId ?? undefined,
    p_owner_user_id: parsed.data.ownerUserId ?? undefined,
    p_notes: parsed.data.notes || undefined,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/companies");
  revalidatePath(`/admin/crm/companies/${parsed.data.companyId}`);
  return { error: null };
}

export async function deleteCompany(input: unknown) {
  const parsed = deleteCompanySchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_company", { p_company: parsed.data.companyId });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/companies");
  return { error: null };
}

export async function assignCompanyToMe(companyId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("assign_company_to_me", { p_company: companyId });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/companies");
  revalidatePath(`/admin/crm/companies/${companyId}`);
  return { error: null };
}

export async function createContact(input: unknown) {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_contact", {
    p_company: parsed.data.companyId,
    p_full_name: parsed.data.fullName,
    p_email: parsed.data.email || undefined,
    p_phone: parsed.data.phone || undefined,
    p_job_title: parsed.data.jobTitle || undefined,
    p_is_primary: parsed.data.isPrimary,
  });
  if (error) return { error: error.message };
  revalidatePath(`/admin/crm/companies/${parsed.data.companyId}`);
  return { error: null, contactId: data as string };
}

export async function updateContact(input: unknown) {
  const parsed = updateContactSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_contact", {
    p_contact: parsed.data.contactId,
    p_full_name: parsed.data.fullName,
    p_email: parsed.data.email || undefined,
    p_phone: parsed.data.phone || undefined,
    p_job_title: parsed.data.jobTitle || undefined,
    p_is_primary: parsed.data.isPrimary,
  });
  if (error) return { error: error.message };
  revalidatePath(`/admin/crm/companies/${parsed.data.companyId}`);
  return { error: null };
}

export async function deleteContact(input: unknown) {
  const parsed = deleteContactSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_contact", { p_contact: parsed.data.contactId });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/companies", "layout");
  return { error: null };
}

export async function createDeal(input: unknown) {
  const parsed = createDealSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_deal", {
    p_org: parsed.data.orgId,
    p_company: parsed.data.companyId,
    p_title: parsed.data.title,
    p_value_once_off_cents: parsed.data.valueOnceOffCents,
    p_value_monthly_cents: parsed.data.valueMonthlyCents,
    p_currency: parsed.data.currency,
    p_expected_close_date: parsed.data.expectedCloseDate || undefined,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/pipeline");
  return { error: null, dealId: data as string };
}

export async function moveDeal(input: unknown) {
  const parsed = moveDealSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("move_deal", {
    p_deal: parsed.data.dealId,
    p_stage: parsed.data.stageId,
    p_lost_reason: parsed.data.lostReasonId || undefined,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/pipeline");
  return { error: null };
}

export async function updateDeal(input: unknown) {
  const parsed = updateDealSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_deal", {
    p_deal: parsed.data.dealId,
    p_title: parsed.data.title,
    p_value_once_off_cents: parsed.data.valueOnceOffCents ?? undefined,
    p_value_monthly_cents: parsed.data.valueMonthlyCents ?? undefined,
    p_expected_close_date: parsed.data.expectedCloseDate ?? undefined,
    p_owner_user_id: parsed.data.ownerUserId ?? undefined,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/pipeline");
  return { error: null };
}

export async function deleteDeal(input: unknown) {
  const parsed = deleteDealSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_deal", { p_deal: parsed.data.dealId });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/pipeline");
  return { error: null };
}

export async function assignDealToMe(dealId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("assign_deal_to_me", { p_deal: dealId });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/pipeline");
  return { error: null };
}

export async function fetchDeal(dealId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_deal", { p_deal: dealId });
  if (error) return { error: error.message, deal: null };
  return { error: null, deal: data as DealDetail };
}

export async function createActivity(input: unknown) {
  const parsed = createActivitySchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_activity", {
    p_company: parsed.data.companyId,
    p_type: parsed.data.type,
    p_body: parsed.data.body,
  });
  if (error) return { error: error.message };
  revalidatePath(`/admin/crm/companies/${parsed.data.companyId}`);
  return { error: null };
}

export async function createTask(input: unknown) {
  const parsed = createTaskSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_task", {
    p_org: parsed.data.orgId,
    p_title: parsed.data.title,
    p_due_at: parsed.data.dueAt || undefined,
    p_company: parsed.data.companyId || undefined,
    p_deal: parsed.data.dealId || undefined,
    p_assignee: parsed.data.assigneeId || undefined,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/tasks");
  return { error: null, taskId: data as string };
}

export async function toggleTask(input: unknown) {
  const parsed = toggleTaskSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const rpc = parsed.data.done ? "complete_task" : "reopen_task";
  const { error } = await supabase.rpc(rpc, { p_task: parsed.data.taskId });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/tasks");
  return { error: null };
}

// ---------- Inbox ----------

export async function markSubmissionSpam(submissionId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_submission_spam", { p_submission: submissionId });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/inbox");
  return { error: null };
}

export async function convertSubmission(submissionId: string, companyName: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("convert_submission", {
    p_submission: submissionId,
    p_company_name: companyName,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/inbox");
  revalidatePath("/admin/crm/companies");
  return { error: null, companyId: data as string };
}

// ---------- Settings: lead sources ----------

export async function createLeadSource(input: { orgId: string; name: string }) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_lead_source", {
    p_org: input.orgId,
    p_name: input.name,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/settings");
  return { error: null };
}

export async function deleteLeadSource(sourceId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_lead_source", { p_source: sourceId });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/settings");
  return { error: null };
}

// ---------- Settings: lost reasons ----------

export async function createLostReason(input: { orgId: string; name: string }) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_lost_reason", {
    p_org: input.orgId,
    p_name: input.name,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/settings");
  return { error: null };
}

export async function deleteLostReason(reasonId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_lost_reason", { p_reason: reasonId });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/settings");
  return { error: null };
}

// ---------- Settings: pipeline stages ----------

export async function createPipelineStage(input: {
  pipelineId: string;
  name: string;
  probability: number;
}) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_pipeline_stage", {
    p_pipeline: input.pipelineId,
    p_name: input.name,
    p_probability: input.probability,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/settings");
  revalidatePath("/admin/crm/pipeline");
  return { error: null };
}

export async function updateLeadSource(input: { sourceId: string; name: string }) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_lead_source", {
    p_source: input.sourceId,
    p_name: input.name,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/settings");
  return { error: null };
}


export async function updateLostReason(input: { reasonId: string; name: string }) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_lost_reason", {
    p_reason: input.reasonId,
    p_name: input.name,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/settings");
  return { error: null };
}

export async function updatePipelineStage(input: {
  stageId: string;
  name: string;
  probability: number;
}) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_pipeline_stage", {
    p_stage: input.stageId,
    p_name: input.name,
    p_probability: input.probability,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/settings");
  revalidatePath("/admin/crm/pipeline");
  return { error: null };
}

export async function deletePipelineStage(stageId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_pipeline_stage", { p_stage: stageId });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/settings");
  revalidatePath("/admin/crm/pipeline");
  return { error: null };
}

export async function reorderPipelineStages(input: {
  pipelineId: string;
  stageIds: string[];
}) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("reorder_pipeline_stages", {
    p_pipeline: input.pipelineId,
    p_stage_ids: input.stageIds,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/settings");
  revalidatePath("/admin/crm/pipeline");
  return { error: null };
}

// ------------- bulk import ---------------------

export async function bulkDeleteCompanies(companyIds: string[]) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("bulk_delete_companies", { p_company_ids: companyIds });
  if (error) return { error: error.message, count: 0 };
  revalidatePath("/admin/crm/companies");
  return { error: null, count: data as number };
}

export async function bulkAssignCompanies(companyIds: string[], ownerId: string | undefined) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("bulk_assign_companies", {
    p_company_ids: companyIds,
    p_owner: ownerId,
  });
  if (error) return { error: error.message, count: 0 };
  revalidatePath("/admin/crm/companies");
  return { error: null, count: data as number };
}

export async function bulkDeleteDeals(dealIds: string[]) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("bulk_delete_deals", { p_deal_ids: dealIds });
  if (error) return { error: error.message, count: 0 };
  revalidatePath("/admin/crm/pipeline");
  return { error: null, count: data as number };
}

export async function bulkAssignDeals(dealIds: string[], ownerId: string | undefined) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("bulk_assign_deals", {
    p_deal_ids: dealIds,
    p_owner: ownerId,
  });
  if (error) return { error: error.message, count: 0 };
  revalidatePath("/admin/crm/pipeline");
  return { error: null, count: data as number };
}

export async function bulkDeleteContacts(contactIds: string[]) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("bulk_delete_contacts", { p_contact_ids: contactIds });
  if (error) return { error: error.message, count: 0 };
  revalidatePath("/admin/crm/contacts", "layout");
  return { error: null, count: data as number };
}

// ----------- csv import actions ------------------


export async function importCompanies(
  orgId: string,
  rows: { name: string; website?: string; industry?: string; city?: string }[],
) {
  const supabase = await createClient();
  const errors: { row: number; error: string }[] = [];
  let created = 0;

  for (let i = 0; i < rows.length; i++) {
    const { name } = rows[i];
    if (!name?.trim()) { errors.push({ row: i + 1, error: "Name is required" }); continue; }

    const { error } = await supabase.rpc("create_company", {
      p_org: orgId,
      p_name: name.trim(),
    });
    if (error) { errors.push({ row: i + 1, error: error.message }); continue; }
    created++;
  }

  revalidatePath("/admin/crm/companies");
  return { error: null, created, failed: errors.length, errors };
}

// ------------ tasks ---------------------

export async function updateTask(input: unknown) {
  const parsed = updateTaskSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_task", {
    p_task: parsed.data.taskId,
    p_title: parsed.data.title,
    p_due_at: parsed.data.dueAt || undefined,
    p_company: parsed.data.companyId ?? undefined,
    p_deal: parsed.data.dealId ?? undefined,
    p_assignee: parsed.data.assigneeId ?? undefined,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/tasks");
  revalidatePath("/admin/crm/companies", "layout");
  return { error: null };
}

export async function deleteTask(input: unknown) {
  const parsed = deleteTaskSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_task", { p_task: parsed.data.taskId });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/tasks");
  return { error: null };
}

export async function fetchTask(taskId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_task", { p_task: taskId });
  if (error) return { error: error.message, task: null };
  return { error: null, task: data as TaskDetail };
}

export async function addDealItem(input: unknown) {
  const parsed = addDealItemSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.rpc("add_deal_item", {
    p_deal: parsed.data.dealId,
    p_description: parsed.data.description,
    p_qty: parsed.data.qty,
    p_unit_amount_cents: parsed.data.unitAmountCents,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/pipeline");
  return { error: null };
}

export async function deleteDealItem(input: unknown) {
  const parsed = deleteDealItemSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_deal_item", { p_item: parsed.data.itemId });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/pipeline");
  return { error: null };
}

export async function createActivityFull(input: unknown) {
  const parsed = createActivityFullSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_activity", {
    p_company: parsed.data.companyId ?? undefined,
    p_type: parsed.data.type,
    p_body: parsed.data.body,
    p_deal: parsed.data.dealId ?? undefined,
    p_contact: parsed.data.contactId ?? undefined,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/crm/activities");
  revalidatePath("/admin/crm/companies", "layout");
  revalidatePath("/admin/crm/pipeline");
  return { error: null };
}