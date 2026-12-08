// src/app/forbidden/page.tsx
import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="flex max-w-sm flex-col gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">No access</h1>
        <p className="text-sm text-muted-foreground">
          Your account isn&apos;t linked to a workspace, or you don&apos;t have permission for this page.
        </p>
        <Link
          href="/login"
          className="text-sm underline underline-offset-4 decoration-border hover:decoration-foreground"
        >
          Back to sign in
        </Link>
      </div>
    </div>
  );
}