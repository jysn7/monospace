"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { createAdmin } from "@/utils/supabase/admin";
import { sendInviteEmail } from "@/lib/email/resend";
import { setActiveOrgCookie } from "@/lib/auth/active-org";
import {
  inviteStaffSchema,
  inviteClientSchema,
  setMemberRoleSchema,
  setMemberStatusSchema,
  setMemberAccessSchema,
  revokeInviteSchema,
  rolePresetSchema,
  updateRolePresetSchema,
  deleteRolePresetSchema,
} from "./schemas";

const firstError = (err: { issues: { message: string }[] }) =>
  err.issues[0]?.message ?? "Invalid input";

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

function firstRow<T>(data: T[] | T | null | undefined): T | null {
  if (!data) return null;
  return Array.isArray(data) ? data[0] ?? null : data;
}

async function resolveInviterContext(
  supabase: Awaited<ReturnType<typeof createClient>>,
  orgId: string,
) {
  const { data: orgName } = await supabase.rpc("get_org_name", { p_org: orgId });
  const { data: profile } = await supabase.rpc("get_my_profile");
  const p = (profile ?? null) as { full_name?: string; email?: string } | null;
  return {
    orgName: (orgName as string | null) ?? "your workspace",
    inviterName: p?.full_name || p?.email || "A teammate",
  };
}

export async function createRolePreset(input: unknown) {
  const parsed = rolePresetSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_role_preset", {
    p_org: parsed.data.orgId,
    p_name: parsed.data.name,
    p_role: parsed.data.role,
    p_access: parsed.data.access,
  });
  if (error) return { error: error.message };

  revalidatePath("/admin/team");
  return { error: null, presetId: data as string };
}

export async function updateRolePreset(input: unknown) {
  const parsed = updateRolePresetSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_role_preset", {
    p_preset_id: parsed.data.presetId,
    p_name: parsed.data.name,
    p_role: parsed.data.role,
    p_access: parsed.data.access,
  });
  if (error) return { error: error.message };

  revalidatePath("/admin/team");
  return { error: null };
}

export async function deleteRolePreset(input: unknown) {
  const parsed = deleteRolePresetSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_role_preset", {
    p_preset_id: parsed.data.presetId,
  });
  if (error) return { error: error.message };

  revalidatePath("/admin/team");
  return { error: null };
}

async function magicLinkFor(email: string, acceptUrl: string) {
  const admin = createAdmin();
  const u = new URL(acceptUrl);
  const next = u.pathname + u.search;
  const redirectTo = `${siteUrl()}/auth/callback?next=${encodeURIComponent(next)}`;

  // Try invite first (creates user), fallback to magiclink
  let gen = await admin.auth.admin.generateLink({
    type: "invite",
    email,
    options: { redirectTo },
  });

  if (gen.error && (gen.error.status === 422 || /already.*registered/i.test(gen.error.message))) {
    gen = await admin.auth.admin.generateLink({
      type: "magiclink",
      email,
      options: { redirectTo },
    });
  }

  if (gen.error) throw new Error(gen.error.message);

  // Build our own link using the token hash
  const tokenHash = gen.data.properties.hashed_token;
  const type = gen.data.properties.verification_type;

  return `${siteUrl()}/auth/confirm?token_hash=${tokenHash}&type=${type}&next=${encodeURIComponent(next)}`;
}

export async function switchOrg(orgId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_active_org", { p_org: orgId });
  if (error) return { error: error.message };

  await setActiveOrgCookie(orgId);
  revalidatePath("/", "layout");
  return { error: null };
}

export async function inviteStaff(input: unknown) {
  const parsed = inviteStaffSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_invitation", {
    p_org: parsed.data.orgId,
    p_email: parsed.data.email,
    p_kind: "staff",
    p_role: parsed.data.role,
    p_job_title: parsed.data.jobTitle || undefined,
    p_access: parsed.data.access,
  });
  if (error) return { error: error.message };

  const rows = data as { invitation_id: string; token: string }[] | null;
  const row = firstRow(rows);
  if (!row?.token) return { error: "Invitation created but no token returned." };

  const acceptUrl = `${siteUrl()}/accept-invite?token=${row.token}`;
  let inviteUrl: string;
  try {
    inviteUrl = await magicLinkFor(parsed.data.email, acceptUrl);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not generate invite link." };
  }

  const { orgName, inviterName } = await resolveInviterContext(supabase, parsed.data.orgId);
  try {
    await sendInviteEmail({
      to: parsed.data.email,
      kind: "staff",
      inviteUrl,
      orgName,
      inviterName,
    });
  } catch (err) {
    console.error("[inviteStaff] email send failed:", err);
    return { error: "Invitation saved but email could not be sent." };
  }

  revalidatePath("/admin/team");
  return { error: null, invitationId: row.invitation_id };
}

export async function inviteClient(input: unknown) {
  const parsed = inviteClientSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_invitation", {
    p_org: parsed.data.orgId,
    p_email: parsed.data.email,
    p_kind: "client",
    p_company_id: parsed.data.companyId,
    p_client_role: parsed.data.clientRole,
  });
  if (error) return { error: error.message };

  const rows = data as { invitation_id: string; token: string }[] | null;
  const row = firstRow(rows);
  if (!row?.token) return { error: "Invitation created but no token returned." };

  const acceptUrl = `${siteUrl()}/accept-invite?token=${row.token}`;
  let inviteUrl: string;
  try {
    inviteUrl = await magicLinkFor(parsed.data.email, acceptUrl);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not generate invite link." };
  }

  const { orgName, inviterName } = await resolveInviterContext(supabase, parsed.data.orgId);
  try {
    await sendInviteEmail({
      to: parsed.data.email,
      kind: "client",
      inviteUrl,
      orgName,
      inviterName,
    });
  } catch (err) {
    console.error("[inviteClient] email send failed:", err);
    return { error: "Invitation saved but email could not be sent." };
  }

  revalidatePath("/admin/team");
  return { error: null, invitationId: row.invitation_id };
}
export async function revokeInvite(input: unknown) {
  const parsed = revokeInviteSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("revoke_invitation", {
    p_invitation_id: parsed.data.invitationId,
  });
  if (error) return { error: error.message };

  revalidatePath("/admin/team");
  return { error: null };
}

export async function setMemberRole(input: unknown) {
  const parsed = setMemberRoleSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_member_role", {
    p_membership_id: parsed.data.membershipId,
    p_role: parsed.data.role,
  });
  if (error) return { error: error.message };

  revalidatePath("/admin/team");
  return { error: null };
}

export async function setMemberStatus(input: unknown) {
  const parsed = setMemberStatusSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_member_status", {
    p_membership_id: parsed.data.membershipId,
    p_status: parsed.data.status,
  });
  if (error) return { error: error.message };

  revalidatePath("/admin/team");
  return { error: null };
}

export async function setMemberAccess(input: unknown) {
  const parsed = setMemberAccessSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_member_access", {
    p_membership_id: parsed.data.membershipId,
    p_access: parsed.data.access,
  });
  if (error) return { error: error.message };

  revalidatePath("/admin/team");
  return { error: null };
}