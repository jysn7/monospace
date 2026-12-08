"use client";

import React, { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField, inputClass, primaryButtonClass } from "@/components/forms/form-field";
import { cn } from "@/lib/utils";
import { requestPasswordReset } from "../actions";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Please enter a valid email address.");

    setBusy(true);
    try {
      const result = await requestPasswordReset(email.trim());
      if (result.error) return setError(result.error);
      setSent(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <Alert className="rounded-md border border-border bg-card">
        <AlertDescription className="break-words text-sm leading-relaxed text-muted-foreground">
          If an account exists for <span className="text-foreground">{email.trim()}</span>, a reset link is on its way. It
          can take a minute to arrive.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {error && (
        <Alert className="rounded-md border border-danger/30 bg-danger-soft">
          <AlertDescription className="text-xs text-danger">{error}</AlertDescription>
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
          className={cn(inputClass, "focus-visible:border-primary focus-visible:ring-primary/50")}
        />
      </FormField>

      <Button type="submit" disabled={busy} variant="default">
        {busy ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}