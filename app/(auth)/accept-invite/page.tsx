// src/app/(auth)/accept-invite/page.tsx
import React from "react";
import { redirect } from "next/navigation";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AcceptInvite } from "@/features/auth/components/accept-invite";
import { createClient } from "@/utils/supabase/server";

export default async function AcceptInvitePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  if (!token) redirect("/login?error=missing-invite-token");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/accept-invite?token=${token}`)}`);
  }

  const { data: invite } = await supabase.rpc("get_invitation_details", { p_token: token });
  if (!invite) redirect("/login?error=invalid-invite");

  const details = invite as { inviter: string; organisation: string; role: string };

  return (
    <main className="flex min-h-dvh w-full items-center justify-center px-6 py-12">
      <div className="flex w-full max-w-md flex-col gap-6">
        <AuthHeading
          eyebrow="Invitation"
          title="You're invited."
          description="Accept your invitation to get access to your portal."
        />
        <AuthCard footer="Wasn't expecting this? You can safely ignore the invitation.">
          <AcceptInvite invite={details} token={token} />
        </AuthCard>
      </div>
    </main>
  );
}