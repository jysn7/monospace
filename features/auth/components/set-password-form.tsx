// src/features/auth/components/set-password-form.tsx
"use client";

import React, { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField, inputClass } from "@/components/forms/form-field";
import { changePassword } from "../actions";
import { setPasswordSchema } from "../schemas";

const rules = [
  { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { label: "A letter and a number", test: (v: string) => /[A-Za-z]/.test(v) && /\d/.test(v) },
];

export function SetPasswordForm() {
  const [password, setPasswordValue] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allRulesPass = rules.every((r) => r.test(password));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = setPasswordSchema.safeParse({ password, confirmPassword: confirm });
    if (!parsed.success) {
      return setError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    setBusy(true);
    const result = await changePassword(parsed.data);
    setBusy(false);

    if (result.error) return setError(result.error);

    window.location.href = "/";
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {error && (
        <Alert className="rounded-md border-danger/30 bg-danger-soft py-2.5">
          <AlertDescription className="text-xs text-danger">{error}</AlertDescription>
        </Alert>
      )}

      <FormField
        label="New password"
        htmlFor="password"
        action={
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="text-xs text-muted-foreground underline underline-offset-4 decoration-border transition hover:text-foreground hover:decoration-foreground"
          >
            {show ? "Hide" : "Show"}
          </button>
        }
      >
        <Input
          id="password"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Choose a password"
          value={password}
          onChange={(e) => setPasswordValue(e.target.value)}
          className={inputClass}
        />
      </FormField>

      <ul className="flex flex-col gap-1.5">
        {rules.map((r) => {
          const ok = r.test(password);
          return (
            <li
              key={r.label}
              className={`flex items-center gap-2 text-xs transition ${
                ok ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  ok ? "bg-success" : "bg-muted-foreground/40"
                }`}
              />
              {r.label}
            </li>
          );
        })}
      </ul>

      <FormField label="Confirm password" htmlFor="confirm">
        <Input
          id="confirm"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={inputClass}
        />
      </FormField>

      <Button type="submit" disabled={busy || !allRulesPass} variant="default">
        {busy ? "Saving…" : "Set password"}
      </Button>
    </form>
  );
}