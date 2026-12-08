# Development guide

## Project structure

```text
app/
  (auth)/                  Public authentication pages and callback routes
  (admin)/admin/           Staff workspace pages and layouts
  (portal)/portal/         Client workspace pages and layouts
  api/                     Route handlers (currently debug-only)
components/
  data/                    Tables, money, status, and dashboard display
  feedback/                Access and error feedback
  forms/                   Shared form field primitives
  layout/                  App shell, navigation, headers, and menus
  ui/                      Shared UI primitives
config/                    Navigation and module/access configuration
features/<feature>/        Feature-specific server logic and UI
hooks/                     Shared React hooks
lib/
  auth/                    User context, access guards, and org selection
  email/                   Resend integration
  mock/                    Temporary dashboard fixtures
types/                     Generated Supabase database types
utils/supabase/            Supabase browser/server/admin/session clients
```

The parenthesized route folders are Next.js route groups; their names do not appear in the URL. Keep route-specific UI in `app/` and reusable feature behavior in `features/`.

## Naming conventions

- Route folders and URLs: lowercase, URL-oriented paths (`forgot-password`, `admin/team`).
- React components and component files: PascalCase exports; use kebab-case file names when a component file is introduced.
- Functions, variables, and hooks: camelCase; hooks start with `use`.
- Feature directories and module keys: lowercase, concise names.
- Server actions: exported verbs describing the mutation, such as `inviteStaff` or `setMemberRole`.
- RPC names and database identifiers: snake_case (for example `list_org_members`).
- Zod schemas: `<operation>Schema`; export inferred input types where they are used elsewhere.

Follow existing nearby file naming where it differs. Do not rename established files just to normalize them.

## Feature implementation pattern

`features/auth/` and `features/team/` show the current pattern:

```text
features/<feature>/
  actions.ts              "use server" mutations; parse input and call an integration/RPC
  queries.ts              Server-only reads; throw when an RPC fails
  schemas.ts              Zod input validation and inferred types
  components/             Feature-only UI
```

Not every folder has all of these files. The CRM files are currently empty, and several feature directories contain no implementation. For a new data-backed feature, follow this sequence:

1. Confirm the database function and behavior exist; generated types alone do not prove an RPC is deployed or authorized.
2. Add/confirm typed input validation in `schemas.ts`.
3. Put server-side reads in `queries.ts` and mutations in `"use server"` `actions.ts`.
4. Keep route pages as server components where practical; load data there and pass it to client components.
5. Apply authorization at the route boundary and in the database operation; hiding a navigation link is not authorization.
6. Revalidate the affected route after successful mutations and return/report errors explicitly.
7. Add navigation only when a usable route exists, and document incomplete behavior.

## Data access and security boundaries

- `utils/supabase/client.ts` is the browser client; `server.ts` is for server components/actions; `session.ts` refreshes auth cookies; `admin.ts` uses the server-only secret key.
- Never import the admin client into browser code or expose `SUPABASE_SECRET_KEY`.
- Keep auth methods (`supabase.auth.*`) separate from database RPC calls.
- The team feature validates action inputs with Zod and makes database requests through RPCs. Follow that pattern where suitable, but confirm each RPC's server-side authorization before relying on it.
- The contents of `types/database.types.ts` describe types, not RLS settings, constraints, triggers, or current production schema behavior.

## UI and component conventions

- Shared primitives are in `components/ui/`; shared layout, data, form, and feedback components are in their matching `components/` subfolders.
- Use theme variables from `app/globals.css` instead of hard-coding theme colors.
- This project uses `@base-ui/react`, not Radix UI. Check the existing component API before using primitive props; don't assume Radix-only props are available.
- Keep feature-only components under `features/<feature>/components/`.
- The current visual system uses compact, neutral surfaces with lime as the primary accent. Check nearby components before introducing new styles.

## Module-key consistency note

Module labels currently differ across files: `config/modules.ts` and `config/nav.admin.ts` use `content`, while `features/team/components/module-access.tsx` lists `cms`. Verify the key expected by the database before changing access behavior; do not silently introduce another spelling.

## Validation

```bash
npm run lint
npm run typecheck
npm run build
```

Use the smallest relevant check for a change. The project currently has no test script in `package.json`.

