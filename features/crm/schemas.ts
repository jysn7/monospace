import { z } from "zod";

const uuid = z.string().uuid();
const optionalText = z.string().trim().max(500).optional().or(z.literal(""));

export const createCompanySchema = z.object({
  orgId: uuid,
  name: z.string().trim().min(1, "Name is required.").max(200),
});

export const updateCompanySchema = z.object({
  companyId: uuid,
  name: z.string().trim().min(1, "Name is required.").max(200),
  website: optionalText,
  industry: optionalText,
  city: optionalText,
  lifecycle: z.enum(["lead", "prospect", "client", "churned", "lost"]),
  sourceId: z.string().uuid().optional().nullable(),
  ownerUserId: z.string().uuid().optional().nullable(),
  notes: optionalText,
});

export const deleteCompanySchema = z.object({ companyId: uuid });

export const contactSchema = z.object({
  companyId: uuid,
  fullName: z.string().trim().min(1, "Name is required.").max(200),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  jobTitle: z.string().trim().max(120).optional().or(z.literal("")),
  isPrimary: z.boolean().default(false),
});

export const updateContactSchema = contactSchema.extend({
  contactId: uuid,
});

export const deleteContactSchema = z.object({ contactId: uuid });

export const createDealSchema = z.object({
  orgId: uuid,
  companyId: uuid,
  title: z.string().trim().min(1, "Title is required.").max(200),
  valueOnceOffCents: z.number().int().nonnegative().default(0),
  valueMonthlyCents: z.number().int().nonnegative().default(0),
  currency: z.string().length(3).default("ZAR"),
  expectedCloseDate: z.string().optional().nullable(),
});

export const updateDealSchema = z.object({
  dealId: uuid,
  title: z.string().trim().min(1, "Title is required.").max(200),
  valueOnceOffCents: z.number().int().nonnegative().optional().nullable(),
  valueMonthlyCents: z.number().int().nonnegative().optional().nullable(),
  expectedCloseDate: z.string().optional().nullable(),
  ownerUserId: z.string().uuid().optional().nullable(),
});

export const moveDealSchema = z.object({
  dealId: uuid,
  stageId: uuid,
  lostReasonId: z.string().uuid().optional().nullable(),
});

export const deleteDealSchema = z.object({ dealId: uuid });

export const createActivitySchema = z.object({
  companyId: uuid,
  type: z.enum(["note", "call", "email", "whatsapp", "meeting", "audit_sent"]),
  body: z.string().trim().min(1, "Body is required.").max(2000),
});

export const createTaskSchema = z.object({
  orgId: uuid,
  title: z.string().trim().min(1, "Title is required.").max(200),
  dueAt: z.string().optional().nullable(),
  companyId: z.string().uuid().optional().nullable(),
  dealId: z.string().uuid().optional().nullable(),
  assigneeId: z.string().uuid().optional().nullable(),
});

export const toggleTaskSchema = z.object({
  taskId: uuid,
  done: z.boolean(),
});

export const createLeadSourceSchema = z.object({
  orgId: uuid,
  name: z.string().trim().min(1, "Name is required.").max(120),
});

export const createLostReasonSchema = z.object({
  orgId: uuid,
  name: z.string().trim().min(1, "Name is required.").max(120),
});

export const createPipelineStageSchema = z.object({
  pipelineId: uuid,
  name: z.string().trim().min(1, "Name is required.").max(120),
  probability: z.number().int().min(0).max(100).default(0),
});

export const updatePipelineStageSchema = z.object({
  stageId: uuid,
  name: z.string().trim().min(1, "Name is required.").max(120),
  probability: z.number().int().min(0).max(100),
});

export const convertSubmissionSchema = z.object({
  submissionId: uuid,
  companyName: z.string().trim().min(1, "Company name is required.").max(200),
});

export const updateTaskSchema = z.object({
  taskId: z.string().uuid(),
  title: z.string().trim().min(1, "Title is required.").max(200),
  dueAt: z.string().optional().nullable(),
  companyId: z.string().uuid().optional().nullable(),
  dealId: z.string().uuid().optional().nullable(),
  assigneeId: z.string().uuid().optional().nullable(),
});

export const deleteTaskSchema = z.object({ taskId: z.string().uuid() });

export const companyFiltersSchema = z.object({
  search: z.string().optional(),
  stage: z.enum(["lead", "prospect", "client", "churned", "lost"]).optional().nullable(),
  ownerUserId: z.string().uuid().optional().nullable(),
  sourceId: z.string().uuid().optional().nullable(),
  sort: z.enum(["name", "created_at", "stage"]).default("created_at"),
  dir: z.enum(["asc", "desc"]).default("desc"),
  limit: z.number().int().min(1).max(200).default(50),
  offset: z.number().int().nonnegative().default(0),
});

export const addDealItemSchema = z.object({
  dealId: uuid,
  description: z.string().trim().min(1, "Description required.").max(500),
  qty: z.number().positive(),
  unitAmountCents: z.number().int().nonnegative(),
});

export const deleteDealItemSchema = z.object({ itemId: uuid });

export const createActivityFullSchema = z.object({
  companyId: z.string().uuid().optional().nullable(),
  dealId: z.string().uuid().optional().nullable(),
  contactId: z.string().uuid().optional().nullable(),
  type: z.enum(["note", "call", "email", "whatsapp", "meeting", "audit_sent"]),
  body: z.string().trim().min(1).max(2000),
}).refine(
  (v) => v.companyId || v.dealId || v.contactId,
  { message: "Link this activity to a company, deal, or contact." }
);

export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
export type CreateDealInput = z.infer<typeof createDealSchema>;
export type UpdateDealInput = z.infer<typeof updateDealSchema>;
export type MoveDealInput = z.infer<typeof moveDealSchema>;
export type CreateActivityInput = z.infer<typeof createActivitySchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type DeleteTaskInput = z.infer<typeof deleteTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type CreateActivityFullSchema = z.infer<typeof createActivityFullSchema>;
export type AddDealItemSchema = z.infer<typeof addDealItemSchema>;
export type DeleteDealItemSchema = z.infer<typeof deleteDealItemSchema>;