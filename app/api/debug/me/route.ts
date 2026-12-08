// app/api/debug/me/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: rpc, error } = await supabase.rpc("get_my_context");
  return NextResponse.json({ hasUser: !!user, userId: user?.id ?? null, rpc, rpcError: error?.message ?? null });
}