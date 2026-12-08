// features/auth/actions.ts
"use server";

import { createClient } from "@/utils/supabase/server";
import {
  loginSchema,
  forgotPasswordSchema,
  setPasswordSchema,
  acceptInviteSchema,
  type AcceptInviteInput,
} from "./schemas";

const firstError = (err: { issues: { message: string }[] }) =>
  err.issues[0]?.message ?? "Invalid input";

export async function signIn(input: { email: string; password: string }) {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { error: firstError(parsed.error), redirectTo: null };
  }
  const { email, password } = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message, redirectTo: null };

  const { data: ctx } = await supabase.rpc("get_my_context");
  const c = ctx as { staff?: unknown[]; client?: unknown[] } | null;
  const redirectTo = c?.staff?.length ? "/admin" : c?.client?.length ? "/portal" : "/forbidden";
  return { error: null, redirectTo };
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) return { error: error.message };
  return { error: null };
}

export async function changePassword(input: { password: string; confirmPassword: string }) {
  const parsed = setPasswordSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };

  const { error: markErr } = await supabase.rpc("mark_password_changed");
  if (markErr) return { error: markErr.message };

  return { error: null };
}

export async function acceptInvite(input: AcceptInviteInput) {
  const parsed = acceptInviteSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in to accept this invitation." };

  const { error } = await supabase.rpc("accept_invitation", {
    p_token: parsed.data.token,
  });
  if (error) return { error: error.message };

  return { error: null };
}

export async function requestPasswordReset(input: string) {
  const parsed = forgotPasswordSchema.safeParse({ email: input });
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const redirectTo = `${siteUrl.replace(/\/$/, "")}/auth/callback?next=/set-password`;
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo,
  });
  if (error) return { error: error.message };
  return { error: null };
}