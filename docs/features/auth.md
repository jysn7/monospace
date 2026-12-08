# Authentication

**Status: implemented** for the listed staff/client account flows.

## User-facing routes

| Route | Purpose |
| --- | --- |
| `/login` | Email/password sign-in |
| `/forgot-password` | Request a Supabase password reset |
| `/set-password` | Set a new password, including after an invitation |
| `/accept-invite` | Review and accept an invitation |
| `/auth/callback` | Exchange a Supabase auth code for a session |
| `/auth/confirm` | Verify a token-hash link and establish a session |
| `/forbidden` | Authenticated user has no permitted app workspace |

Source pages are under `app/(auth)/`; shared forms and action logic are in `features/auth/`.

## Implemented behavior

- Email/password sign-in via `signInWithPassword`.
- Sign-out via Supabase Auth.
- Password reset email requests.
- Invite acceptance for authenticated invitees.
- Password updates and clearing the `must_change_password` state.
- Redirect to `/admin`, `/portal`, or `/forbidden` based on the context returned by `get_my_context`.
- Session refresh and route gating through `proxy.ts`.

## Flow outline

1. Sign-in is validated by `features/auth/schemas.ts` and submitted by `features/auth/actions.ts`.
2. Supabase session callbacks run through `/auth/callback` (code flow) or `/auth/confirm` (token-hash flow).
3. The proxy refreshes the session and enforces the password-change gate.
4. Invite links land on `/accept-invite`; accepting calls the `accept_invitation` RPC.
5. Password resets use Supabase Auth and return to `/set-password`.

The invitation email generation and delivery implementation is in `features/team/actions.ts` and `lib/email/resend.ts`, not in the auth feature folder.

## Key files

- `features/auth/actions.ts` and `features/auth/schemas.ts`
- `features/auth/components/`
- `app/(auth)/`
- `proxy.ts`
- `utils/supabase/session.ts`
- `lib/auth/get-context.ts` and `lib/auth/require-access.ts`

## When extending auth

Validate inputs with Zod, keep secret-key operations server-only, and maintain safe callback redirects. Auth state is not a substitute for staff module/client-company authorization; use the relevant guards and database function protections too.

