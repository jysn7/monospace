import { AuthSplit } from "@/components/layout/auth-split";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <AuthSplit>
      <div className="flex flex-col gap-6">
        <AuthHeading title="Sign in" description="Welcome back. Enter your details to continue." />
        <LoginForm />
      </div>
    </AuthSplit>
  );
}