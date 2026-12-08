import { z } from "zod";

const email = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .email("Enter a valid email address.");

const accessLevel = z.enum(["none", "view", "edit", "manage"]);

export const inviteStaffSchema = z.object({
  orgId: z.string().uuid(),
  email,
  role: z.enum(["staff", "admin", "owner"]).default("staff"),
  jobTitle: z.string().trim().max(120).optional(),
  access: z.record(z.string(), accessLevel).default({}),
});

export const inviteClientSchema = z.object({
  orgId: z.string().uuid(),
  email,
  companyId: z.string().uuid("Select a company."),
  clientRole: z.enum(["client_admin", "client_user"]).default("client_user"),
});

export const setMemberRoleSchema = z.object({
  membershipId: z.string().uuid(),
  role: z.enum(["staff", "admin", "owner"]),
});

export const setMemberStatusSchema = z.object({
  membershipId: z.string().uuid(),
  status: z.enum(["active", "disabled"]),
});

export const setMemberAccessSchema = z.object({
  membershipId: z.string().uuid(),
  access: z.record(z.string(), accessLevel),
});

export const revokeInviteSchema = z.object({
  invitationId: z.string().uuid(),
});

// features/team/schemas.ts — add
export const rolePresetSchema = z.object({
  orgId: z.string().uuid(),
  name: z.string().trim().min(1, "Name is required.").max(80),
  role: z.enum(["staff", "admin", "owner"]),
  access: z.record(z.string(), accessLevel).default({}),
});

export const updateRolePresetSchema = rolePresetSchema.extend({
  presetId: z.string().uuid(),
});

export const deleteRolePresetSchema = z.object({
  presetId: z.string().uuid(),
});

export type RolePresetInput = z.infer<typeof rolePresetSchema>;
export type UpdateRolePresetInput = z.infer<typeof updateRolePresetSchema>;

export type InviteStaffInput = z.infer<typeof inviteStaffSchema>;
export type InviteClientInput = z.infer<typeof inviteClientSchema>;
export type SetMemberRoleInput = z.infer<typeof setMemberRoleSchema>;
export type SetMemberStatusInput = z.infer<typeof setMemberStatusSchema>;
export type SetMemberAccessInput = z.infer<typeof setMemberAccessSchema>;