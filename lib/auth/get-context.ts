import { cache } from "react";
import { createClient } from "@/utils/supabase/server";

export type AccessLevel = "none" | "view" | "edit" | "manage";

export type AppContext = {
  userId: string;
  profile: {
    id: string;
    full_name: string;
    avatar_url: string | null;
    must_change_password?: boolean;
  };
  staff: Array<{
    membership_id: string;
    organization_id: string;
    organization_name: string;
    organization_slug: string;
    role: "owner" | "admin" | "staff";
    job_title: string | null;
    access: Record<string, AccessLevel>;
  }>;
  client: Array<{
    company_id: string;
    company_name: string;
    organization_id: string;
    role: "client_admin" | "client_user";
  }>;
};

export const getContext = cache(async (): Promise<AppContext | null> => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase.rpc("get_my_context");
  if (error || !data) return null;

  const raw = data as Omit<AppContext, "userId"> & { user_id: string };
  return { ...raw, userId: raw.user_id };
});