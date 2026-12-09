# Project context

Monospace is a multi-tenant agency operations app for staff and clients. The repository is an early implementation: authentication and team management are functional; most operational modules are not. Use this file as a quick orientation, then follow the linked guides for details.

## Current implementation

- **Authentication:** sign-in/out, staff/client invitation acceptance, password reset, and forced password changes are implemented.
- **Team:** member and invitation lists, staff/client invites, role and module access changes, role presets, and organization switching are implemented.
- **CRM:** company, contact, deal, pipeline, task, activity, form-submission inbox, and CRM settings workflows are implemented.
- **Admin dashboard:** UI exists, but its data comes from `lib/mock/dashboard.ts`.
- **Client portal:** shell and dashboard exist, but the dashboard is mock-backed and linked business pages are absent.
- **Delivery, billing, and content management:** database type definitions and navigation entries exist; feature pages and workflows are not built.

Do not treat a table type, mock widget, or sidebar link as proof of a working feature. The [feature guides](README.md#feature-guides) describe each area's actual status.

## Stack

- Next.js App Router, React, and TypeScript.
- Supabase Auth and Postgres; typed schema snapshot in `types/database.types.ts`.
- Zod validation for auth and team server-action inputs.
- Resend for invitation email.
- Tailwind CSS v4 and shadcn components using Base UI primitives.

## Routes at a glance

| Route area | Source | Purpose/status |
| --- | --- | --- |
| Auth | `app/(auth)/` | Login, reset/set password, invite acceptance, auth callbacks |
| Admin | `app/(admin)/admin/` | Staff shell, mock dashboard, implemented team page |
| Portal | `app/(portal)/portal/` | Client shell and mock dashboard |
| API | `app/api/` | Debug identity endpoint only |
| Forbidden | `app/forbidden/` | Access-denied page |

Parenthesized folders are Next.js route groups and do not appear in URLs.

## Request, data, and access flow

1. Supabase clients are created by `utils/supabase/`: browser (`client.ts`), server (`server.ts`), session refresh (`session.ts`), and privileged server-only (`admin.ts`).
2. `proxy.ts` refreshes auth state, redirects unauthenticated users, routes signed-in users to their workspace, and enforces the password-change gate.
3. `lib/auth/get-context.ts` loads the signed-in user's workspace context through `get_my_context`.
4. `lib/auth/require-access.ts` provides server-side staff/client route guards. The admin and portal layouts provide context to shared UI.
5. Auth and team features use server actions and Supabase RPCs for their implemented operations. The dashboard routes still use fixtures, not feature queries.

The UI access context and hidden navigation items are not a substitute for authorization in server operations. Never expose `SUPABASE_SECRET_KEY` or import the admin client into browser code.

## Structure and conventions

- `app/` owns route pages, layouts, and route handlers.
- `features/<name>/` owns feature schemas, server actions, queries, and feature-specific components.
- `components/` contains shared UI, layout, data, form, and feedback components.
- `config/` contains navigation and module/access labels.
- `lib/` and `utils/` contain shared application and integration helpers.
- `types/` contains generated Supabase TypeScript definitions.

Use the existing auth/team feature pattern: validate mutation inputs with Zod, keep database work server-side, throw or return meaningful errors, and revalidate affected routes after successful writes. See [development conventions](development.md).

## Database caveat

`types/database.types.ts` is the available schema snapshot. No SQL migrations, DDL, RLS policy definitions, or database function bodies are checked into this repository. Do not infer deployed behavior or authorization from the types alone; read the [database reference](database.md) before extending data access.

Module keys are centralized in `config/modules.ts` and currently include `cms`, `crm`, `delivery`, `billing`, `team`, and `settings`. The team access editor also exposes the same key set.

## Read next

- [Developer documentation index](README.md)
- [Development and naming conventions](development.md)
- [Database/schema snapshot](database.md)
- [Authentication](features/auth.md)
- [Team and access](features/team.md)
- [All feature guides](README.md#feature-guides)
