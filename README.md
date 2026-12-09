# Monospace

Monospace is a multi-tenant agency operations app built with Next.js, TypeScript, and Supabase. It is intended to bring staff workflows and a client portal together; several of those modules are still scaffolds, not working product features.

## What works today

| Area | Status |
| --- | --- |
| Authentication | Implemented sign-in/out, invite acceptance, password reset, and forced password changes |
| Team management | Implemented staff/client invitations, member roles and access, role presets, and workspace switching |
| Admin dashboard | UI is present but uses mock data |
| Client portal dashboard | UI is present but uses mock data |
| CRM | Implemented company, contact, deal pipeline, task, activity, inbox, and CRM settings workflows |
| Delivery, billing, and content management | Database types and navigation scaffolding exist; feature pages and workflows are not implemented |

See the [feature guides](docs/README.md#feature-guides) for the exact scope and code entry points.

## Run locally

### Requirements

- Node.js and npm
- Supabase project credentials for the app
- Resend credentials to send team/client invitations

### Setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create `.env.local` in the repository root. Set values from your own development services; do not commit this file.

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
   SUPABASE_SECRET_KEY=
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   RESEND_API_KEY=
   RESEND_FROM_EMAIL=
   ```

   `SUPABASE_SECRET_KEY` is server-only and must never be exposed to browser code. `NEXT_PUBLIC_SITE_URL` is used when generating authentication and invitation links.

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

## Useful commands

```bash
npm run dev        # Start Next.js in development
npm run build      # Production build
npm run start      # Serve a production build
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript without emitting files
npm run db:types   # Regenerate types/database.types.ts from the linked Supabase project
```

`npm run db:types` uses the Supabase CLI and a linked project. There are no database migrations or SQL definitions checked into this repository, so the generated types are the only database schema snapshot available here.

## Where things live

```text
app/                 App Router pages, route handlers, and layouts
  (auth)/            Sign-in, invite, and password flows
  (admin)/admin/     Staff workspace
  (portal)/portal/   Client workspace shell and dashboard
components/          Shared UI, layout, data display, and feedback components
config/              Navigation, module/access labels, dashboard config
features/            Feature-specific actions, queries, schemas, and components
lib/                 Authentication context, formatting, email, and mock dashboard data
utils/supabase/      Browser, server, admin, and session Supabase clients
types/               Generated Supabase TypeScript types
docs/                Architecture notes, schema inventory, and feature guides
```

## Data and access

- The typed Supabase client is parameterized by `types/database.types.ts`.
- Authentication and app context use Supabase Auth and RPCs. Team data is read and changed through RPCs in `features/team/`.
- Route protection is handled by `proxy.ts` and server-side guards in `lib/auth/require-access.ts`.
- The admin and portal dashboard currently render fixtures from `lib/mock/dashboard.ts`; they are not evidence of live CRM, delivery, or billing integrations.
- Never infer database policies or live data from generated TypeScript types alone. See [Database reference](docs/database.md).

## Start here

- [Documentation index](docs/README.md)
- [Development conventions and folder structure](docs/development.md)
- [Database/schema snapshot](docs/database.md)
- [Authentication](docs/features/auth.md)
- [Team and access](docs/features/team.md)
- [CRM](docs/features/crm.md)
- [Delivery](docs/features/delivery.md)
- [Billing](docs/features/billing.md)
- [Content management](docs/features/cms.md)
- [Client portal](docs/features/portal.md)
- [Dashboards](docs/features/dashboard.md)
