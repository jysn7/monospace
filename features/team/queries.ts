import "server-only";
import { createClient } from "@/utils/supabase/server";

export type MemberRow = {
  membership_id: string;
  user_id: string;
  full_name: string;
  email: string | null;
  role: "owner" | "admin" | "staff";
  job_title: string | null;
  status: "active" | "disabled";
  access: Record<string, "none" | "view" | "edit" | "manage">;
  created_at: string;
};

export type InvitationRow = {
  id: string;
  email: string;
  kind: "staff" | "client";
  role: "owner" | "admin" | "staff" | null;
  company_id: string | null;
  company_name: string | null;
  status: "pending" | "accepted" | "revoked" | "expired";
  expires_at: string;
  created_at: string;
};

export type CompanyRow = { id: string; name: string };

export async function listMembers(orgId: string): Promise<MemberRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_org_members", { p_org: orgId });
  if (error) throw new Error(`list_org_members: ${error.message}`);
  return (data ?? []) as MemberRow[];
}

export async function listInvitations(orgId: string): Promise<InvitationRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_org_invitations", { p_org: orgId });
  if (error) throw new Error(`list_org_invitations: ${error.message}`);
  return (data ?? []) as InvitationRow[];
}

export async function listCompanies(orgId: string): Promise<CompanyRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_org_companies", { p_org: orgId });
  if (error) throw new Error(`list_org_companies: ${error.message}`);
  return (data ?? []) as CompanyRow[];
}

// features/team/queries.ts — add
export type RolePresetRow = {
  id: string;
  name: string;
  role: "owner" | "admin" | "staff";
  access: Record<string, "none" | "view" | "edit" | "manage">;
  created_at: string;
};

export async function listRolePresets(orgId: string): Promise<RolePresetRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_role_presets", { p_org: orgId });
  if (error) throw new Error(`list_role_presets: ${error.message}`);
  return (data ?? []) as RolePresetRow[];
}