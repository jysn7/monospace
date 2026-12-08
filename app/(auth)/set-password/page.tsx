// src/app/(auth)/set-password/page.tsx
import React from "react";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { AuthCard } from "@/features/auth/components/auth-card";
import { SetPasswordForm } from "@/features/auth/components/set-password-form";

export default function SetPasswordPage() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center px-6 py-12">
      <div className="flex w-full max-w-md flex-col gap-6">
        <AuthHeading eyebrow="Account setup" title="Set your password." description="Choose a password to secure your account." />
        <AuthCard>
          <SetPasswordForm />
        </AuthCard>
      </div>
    </main>
  );
}