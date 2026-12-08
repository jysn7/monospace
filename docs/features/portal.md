# Client portal

**Status: shell and mock dashboard only.** A portal layout and a dashboard UI exist, but business data is read from fixtures; project, request, invoice, and message workflows are not implemented.

## What exists

- Route group: `app/(portal)/portal/`.
- `app/(portal)/portal/layout.tsx` requires a client membership and builds the portal shell.
- `app/(portal)/portal/page.tsx` renders mock projects, invoices, requests, and activity from `lib/mock/dashboard.ts`.
- The database type snapshot includes `company_members` and portal-relevant delivery/billing tables.

The dashboard links (for example project and invoice detail links) do not have corresponding pages in the repository. Do not present them as working routes.

## Access model

`lib/auth/get-context.ts` returns client memberships separately from staff memberships. The portal layout currently selects the first client membership; there is no portal-specific data query or company switcher logic beyond the shell's organization display.

## Before building

Implement company-scoped server-side queries/actions and check authorization for every record. Define which project content, messages, and files are visible to clients before exposing them.

See [Delivery](delivery.md), [Billing](billing.md), and the [database reference](../database.md).

