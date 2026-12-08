"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { signIn } from "../actions";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) return setError("Enter your email and password.");

    setBusy(true);
    const result = await signIn({ email: email.trim(), password });
    setBusy(false);

    if (result.error) return setError(result.error);

    window.location.href = result.redirectTo ?? "/";
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      {error && (
        <Alert className="rounded-md border-destructive/30 bg-destructive/5 py-2.5">
          <AlertDescription className="text-xs text-destructive">{error}</AlertDescription>
        </Alert>
      )}

      <FormField label="Email" htmlFor="email">
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.co.za"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-9 rounded-md text-sm"
        />
      </FormField>

      <FormField
        label="Password"
        htmlFor="password"
        action={
          <Link
            href="/forgot-password"
            className="text-xs text-muted-foreground underline underline-offset-4 decoration-border transition hover:text-foreground hover:decoration-foreground"
          >
            Forgot password?
          </Link>
        }
      >
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="h-9 rounded-md text-sm"
        />
      </FormField>

      <Button
        type="submit"
        disabled={busy}
        className="mt-1 h-9 w-full rounded-md bg-foreground text-sm font-medium text-background hover:bg-foreground/90"
      >
        {busy ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}