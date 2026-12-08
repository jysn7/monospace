import React from "react";
import Link from "next/link";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { AuthCard, linkClass } from "@/features/auth/components/auth-card";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center px-6 py-12">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div>
          <AuthHeading
            eyebrow="Reset password"
            title="Forgot your password?"
            description="Enter your email and we'll send you a link to reset it."
          />
        </div>
        <AuthCard
          footer={
            <Link href="/login" className={linkClass}>
              Back to sign in
            </Link>
          }
        >
          <ForgotPasswordForm />
        </AuthCard>
      </div>
    </main>
  );
}