# Monospace — Agency Operating System

Context document for a new AI session. Paste this at the start so the assistant understands the project, its architecture, and its conventions before you ask it to build any feature.

---

## 1. What this is

A multi-tenant SaaS back-office + client portal for a digital agency (South African — ZAR, Africa/Johannesburg timezone, Paystack billing, WhatsApp activity type).

Combines:
- **CRM** — companies/leads, contacts with consent tracking, deals pipeline, activities, tasks
- **Delivery** — projects, milestones, client requests, per-project/request message threads
- **Billing** — invoices, payments (Paystack-aligned), webhooks, document numbering
- **CMS** — services/packages (feeds quotes + public site), case studies, testimonials, team members
- **Team & access** — owner/admin/staff roles + per-module access levels, invitations

Two distinct user populations in one app:
- **Staff** (`memberships`) — use `/admin`
- **Clients** (`company_members`) — use `/portal`

---

## 2. Stack

- **Next.js 15 App Router** (no `src/` folder — `app/`, `components/`, `lib/`, `features/` at root)
- **Supabase** — Postgres, Auth, Storage, RPCs via `supabase.rpc()`
- **`@supabase/ssr`** — server + browser clients, session refresh in `proxy.ts` (Next.js middleware replacement)
- **TypeScript strict**, generated `types/database.types.ts`
- **Tailwind CSS v4** + **shadcn/ui built on Base UI** (not Radix — `asChild` does not exist, use `render` prop)
- **Zod** for validation
- **Resend** for transactional email (invites; Supabase handles password resets/confirmation)
- **Lucide** icons
- **Base UI primitives** — `DropdownMenuLabel` must be inside `DropdownMenuGroup`; `DropdownMenuTrigger` renders its own button (don't wrap in `<Button asChild>`)

---

## 3. Repo layout
app/
├─ (public)/ marketing site
├─ (auth)/ login, accept-invite, set-password, forgot-password, auth/confirm, auth/callback
├─ (admin)/admin/ staff app (layout guards with requireStaff)
├─ (portal)/portal/ client app (layout guards with requireClient)
├─ api/
│ ├─ webhooks/paystack/route.ts
│ └─ forms/[formKey]/route.ts
└─ forbidden/page.tsx
components/
├─ ui/ shadcn primitives (base-ui)
├─ layout/ app-shell, sidebar, topbar, org-switcher, user-menu
├─ data/ data-table, kanban-board, status-badge, money, etc.
├─ forms/ form-field, form-sheet, confirm-dialog, money-input, file-upload
└─ feedback/ access-gate, forbidden, error-boundary
features/
├─ crm/ components/, actions.ts, queries.ts, schemas.ts, types.ts
├─ cms/
├─ delivery/
├─ billing/
├─ team/
├─ portal/
└─ auth/
config/ modules.ts, nav.admin.ts, nav.portal.ts, dashboard-widgets.ts
lib/
├─ supabase/ client.ts, server.ts, admin.ts (service role), session.ts
├─ auth/ get-context.ts, require-access.ts, context-provider.tsx, active-org.ts
├─ email/resend.ts
├─ paystack/
├─ format.ts
└─ utils.ts
types/database.types.ts generated via npm run db:types
proxy.ts session refresh + role routing + must_change_password gate

text

---

## 4. Data model — key tables

Every tenant-scoped table carries `organization_id` and uses **composite FKs** `(organization_id, id)` so cross-org references are impossible.

**Platform**
- `organizations` — tenant root
- `profiles` — 1:1 with `auth.users` (includes `email`, `must_change_password`, `password_expires_at`)
- `memberships` — staff (role: owner/admin/staff, status: active/disabled)
- `membership_access` — per-module level (none/view/edit/manage) for staff
- `modules` — crm, delivery, billing, cms, settings, team
- `role_presets` — reusable access templates

**CRM**
- `companies` — lifecycle_stage (lead/prospect/client/churned/lost), source, owner, `deleted_at` soft delete
- `company_members` — client portal users, role: client_admin/client_user
- `contacts`, `contact_consents` (append-only), `suppressions`
- `pipelines`, `pipeline_stages`, `deals`, `deal_items`, `deal_stage_history`, `lost_reasons`
- `activities` (note/call/email/whatsapp/meeting/audit_sent), `tasks`, `form_submissions`

**Catalog/CMS**
- `services` → `service_packages` → `package_features` / `package_prices`
- `hourly_rates`, `case_studies` (+metrics, technologies), `testimonials`, `team_members`
- Draft → published workflow; `publishable_tables` drives auto `published_at`

**Delivery**
- `projects` → `project_milestones`
- `requests` — type: change/issue/quote/question; status: open/in_progress/waiting_client/done/cancelled; priority
- `message_threads` (per project OR per request) → `messages` (`is_internal` flag)
- `files` — metadata only, blobs in Supabase Storage

**Billing**
- `invoices` → `invoice_items` (generated line totals)
- `payments` — Paystack-aligned (`provider_reference` unique), status: pending/success/failed/abandoned/reversed/review
- `webhook_events`, `document_sequences`

**Invitations/Audit**
- `invitations` — sha256 token hash, kind: staff/client, 72h expiry
- `audit_log` — append-only via `prevent_update` trigger

---

## 5. Access model — critical to understand

### Three orthogonal axes

| Axis | Enum | Scope |
|---|---|---|
| Workspace role | `member_role`: staff/admin/owner | whole org |
| Module access | `access_level`: none/view/edit/manage | per module, per staff |
| Client role | `client_role`: client_admin/client_user | per company, portal only |

**owner > admin > staff** controls who can change the team. **client_admin > client_user** controls who can change the client company. Never mixed.

### Rules baked into RPCs

- **owner/admin** → implicit `manage` on everything
- **staff** → only what `membership_access` grants
- Only **owners** can invite owners/admins
- Only **owners** can grant `team: manage`
- Can't grant access you don't hold (`validate_access_map`)
- Can't disable/demote the **last owner**
- Disabled users can't re-activate via old invites

---

## 6. RPC conventions — READ THIS

**All DB operations go through RPCs. No `.from()` raw table reads in the app, except for:**
- Auth operations (`supabase.auth.*`)
- Current-user profile/org context in `get_my_context`

Everything else must be an RPC. This is deliberate:
- RLS is **off** for now (enable + policies later as defense-in-depth; RPCs keep working because `security definer`)
- Authorization lives in `private.has_access()` / `private.is_org_participant()` called explicitly by each RPC
- One authorization path = no bugs from mixing RPC + raw table access

### RPC inventory

**Auth/context**
- `get_my_context()` — returns `{ user_id, profile, staff[], client[] }` (used by every layout + proxy)
- `needs_password_change()` — boolean for `profiles.must_change_password`
- `mark_password_changed()` — clears flag

**Team**
- `create_invitation(...)` — returns `{ invitation_id, token }` (plaintext token; server-only)
- `accept_invitation(p_token)` — validates + creates membership/company_member
- `revoke_invitation(p_invitation_id)`
- `set_member_role/_status/_access(...)`
- `set_active_org(p_org)` — validates org membership (cookie written by action)
- `list_org_members/_invitations/_companies(p_org)` — gated by `team=manage`
- `get_invitation_details(p_token)` — public-safe display fields
- `get_org_name(p_org)`, `get_my_profile()`
- `create_organization(p_name, p_slug)`

**CRM (to build)**
- `list_companies`, `get_company`, `create_company`, `update_company`, `soft_delete_company`
- `list_contacts`, `create_contact`, etc.
- `list_deals` (by pipeline), `move_deal_stage`, `create_deal`, etc.
- `list_activities`, `create_activity`, `list_tasks`, `complete_task`, etc.

**Delivery (to build)**
- `list_projects`, `create_project`, `list_milestones`, `complete_milestone`
- `list_requests`, `create_request`, `update_request_status`
- `list_messages`, `post_message`

**Billing (to build)**
- `list_invoices`, `create_invoice`, `send_invoice`, `void_invoice`
- `list_payments`, `reconcile_payment`
- `record_payment` (webhook-only via service role)

**CMS (to build)**
- `list_services`, `upsert_service`, `publish_service`, `reorder_services`
- Similar for packages, case studies, testimonials, team members

**Pattern for every new RPC:**

```sql
create or replace function public.list_x(p_org uuid)
returns table (...)
language sql stable security definer set search_path = '' as $$
  select ...
  from public.x
  where x.organization_id = p_org
    and private.has_access(p_org, 'module_key', 'view')
  order by ...
$$;
Mutations use plpgsql + explicit private.has_access(..., 'edit'|'manage') + raise exception ... using errcode = '42501' for auth failures, '22023' for validation, '28000' for unauthenticated.

Functions in private schema (never exposed via API)
has_access, is_org_participant, access_level_of, member_role, has_company_access, shares_org_with, validate_access_map, access_rank, role_rank, seed_organization_defaults, handle_new_user (auth trigger), audit_row (trigger), set_updated_at, set_content_status, prevent_update, prevent_delete, sync_user_email, try_uuid

7. Auth flow
Login
/login → server action signIn({ email, password }) → signInWithPassword → returns { error, redirectTo } → window.location.href = redirectTo (full nav to apply cookies + let proxy route by role)

Session
proxy.ts runs updateSession(request) on every request → refreshes cookies → checks getUser() → routes unauthenticated to /login, authenticated at /login to their home (/admin or /portal or /forbidden), gates must_change_password → /set-password

Invite (staff or client)
Admin invites from /admin/team → inviteStaff/inviteClient action

Action calls magicLinkFor(email, acceptUrl):

generateLink({ type: "invite" }) — creates user + link

If 422 email_exists → fallback generateLink({ type: "magiclink" })

Returns token_hash-based link to /auth/confirm (SSR-safe, avoids fragment flow)

Resend sends email with that link

Invitee clicks → /auth/confirm?token_hash=...&type=invite&next=/accept-invite?token=...

/auth/confirm calls verifyOtp({ token_hash, type }) → session cookies set → redirects to next

/accept-invite?token=... sees session, fetches get_invitation_details, shows Accept button

Accept → accept_invitation → must_change_password = true → proxy → /set-password

Set password → changePassword → mark_password_changed → proxy → /admin or /portal

Password reset
/forgot-password → resetPasswordForEmail({ redirectTo: /auth/confirm?next=/set-password }) → user clicks email → /auth/confirm verifies → /set-password → changePassword → /login

Sign out
UserMenu onClick → signOut() server action (no redirect) → window.location.href = "/login" full nav

8. UI conventions
Aesthetic
Supabase/Neon minimal. Not rounded, not playful.

Radii: rounded-md default, rounded-sm for chips, rounded-lg for cards. Never rounded-2xl or rounded-full except specific cases (status dots)

Colors: from app/globals.css — background, foreground, card, muted, border, primary (lime #d1fe71), plus semantic success/warning/danger/info + -soft variants

Dark mode: charcoal (#121212 bg, #1a1a1a card, #262626 border)

Inverted CTA: bg-foreground text-background hover:bg-foreground/90

Borders: border-border hairline

Inputs: h-9 rounded-md with default shadcn styling (primary focus ring/border)

Typography: text-sm body, text-2xl font-semibold tracking-tight headings, text-[11px] uppercase tracking-wider text-muted-foreground for eyebrows/labels

Icons: Lucide, h-3.5 w-3.5 / h-4 w-4

Base UI specifics (not Radix!)
<X asChild> does not exist. Use <X render={<Y/>}>…</X>

<DropdownMenuLabel> must be inside <DropdownMenuGroup>

<DropdownMenuTrigger> renders its own <button> — style it directly, don't wrap in <Button>

<Button> accepts asChild because it translates it to render internally

Sidebar
Flush left, w-64, border-r border-border, full-height sticky top-0

Nav items: rounded-md, active bg-foreground text-background, hover bg-muted

Filtered by useHasAccess(module, level) — items disappear if no access

Data display
Tables: rounded-md border border-border, text-sm, text-xs uppercase tracking-wider text-muted-foreground headers

Status badges: rounded-sm border px-1.5 py-0.5 text-[10px] uppercase tracking-wider with semantic color (border-success/30 bg-success-soft text-success)

Money: <Money cents currency /> component, never raw cents in UI

Empty states: quiet text-muted-foreground — no big illustrations

Forms
FormField wrapper with label + optional action (e.g. "Forgot password?")

All forms noValidate on <form>, validation via Zod on submit

Errors in <Alert className="rounded-md border-danger/30 bg-danger-soft">

Submit buttons disabled during busy state

9. Feature conventions
Every feature folder under features/ follows:

text
features/<name>/
├─ components/       (feature-specific, not reusable across features)
├─ actions.ts        (server actions; call RPCs; validate with zod; revalidatePath)
├─ queries.ts        (server-only; call RPCs; typed return; throw on error)
├─ schemas.ts        (zod: input shapes, inferred types exported)
└─ types.ts          (shared TS types; or inline in queries.ts)
Actions:

ts
"use server";
export async function doThing(input: unknown) {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("do_thing", { ... });
  if (error) return { error: error.message };

  revalidatePath("/admin/<module>");
  return { error: null, ... };
}
Queries:

ts
import "server-only";
export async function listThings(orgId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_things", { p_org: orgId });
  if (error) throw new Error(`list_things: ${error.message}`);
  return (data ?? []) as Thing[];
}
Page (admin):

tsx
export default async function Page() {
  const ctx = await requireStaff("module", "view");
  const currentOrgId = (await activeOrgCookie()) ?? ctx.staff[0].organization_id;
  const current = ctx.staff.find(s => s.organization_id === currentOrgId) ?? ctx.staff[0];

  const things = await listThings(current.organization_id);

  return <PageClient orgId={current.organization_id} things={things} />;
}
Client shell: fetches nothing, receives props from server, useTransition + router.refresh() after mutations

10. Adding a feature — the playbook
When asked to "build the CRM" (or any module):

1. SQL first
Write RPCs for every read + write the module needs. Follow the pattern in §6:

Reads: list_* / get_* with private.has_access(p_org, '<module>', 'view')

Writes: create_* / update_* / delete_* with 'edit' or 'manage'

Mutations that trigger side effects (status change, audit, notifications) use plpgsql + explicit guards

2. features/<module>/schemas.ts
Zod schemas for every action input. email, accessLevel, uuid, money_cents are reusable.

3. features/<module>/queries.ts
One function per RPC read. import "server-only". Throw on RPC error.

4. features/<module>/actions.ts
One function per RPC write. "use server". Validate → RPC → revalidatePath. Return { error } or { error: null, ... }.

5. app/(admin)/admin/<module>/layout.tsx
Optional: await requireStaff("<module>", "view") for the whole subtree.

6. app/(admin)/admin/<module>/page.tsx
Server component. requireStaff(module, level), activeOrgCookie(), list* calls, pass to client shell.

7. features/<module>/components/*-page-client.tsx
"use client" shell. Receives data as props. Handles UI state (dialogs, sheets, filters) + useTransition for mutations.

8. Tables/forms/boards
Use existing primitives: data-table, form-sheet, kanban-board, status-badge, combobox-field, money-input, confirm-dialog.

9. Wire into nav
config/nav.admin.ts — add item with { label, icon, href, access: { module, level } }. Sidebar auto-filters by access.

10. Regenerate types
npm run db:types after SQL. Restart npm run dev.

11. Environment
env
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...       # server-only, admin client
NEXT_PUBLIC_SITE_URL=http://localhost:3000
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL="Studio <team@yourdomain.com>"
Supabase Auth config:

Site URL: http://localhost:3000

Redirect URLs: http://localhost:3000/auth/callback, http://localhost:3000/auth/confirm, http://localhost:3000/**

Email provider: enabled, email confirmation can be OFF (invite flow handles verification via magic link)

12. Scripts
bash
npm run dev          # next dev
npm run db:types     # supabase gen types typescript --linked > types/database.types.ts
Requires npm i -D supabase and npx supabase link --project-ref <ref> once.

13. Common pitfalls (learned the hard way)
asChild doesn't exist on base-ui primitives — use render prop

DropdownMenuLabel requires a DropdownMenuGroup parent — runtime error otherwise

RPCs returning table(...) come back as arrays from supabase.rpc(). Cast to T[], unwrap with firstRow(data)

generateLink({ type: "invite" }) creates the user. Don't pre-create via createUser — you'll get 422 email_exists. Use invite first, fall back to magiclink if 422

Implicit-flow fragment links (#access_token=...) don't work with @supabase/ssr — use hashed_token + /auth/confirm + verifyOtp instead

window.location.href for post-auth nav — router.push races cookie application

Server actions can't redirect inside useTransition — return { error }, navigate from client

firstRow signature must accept T[] | T — RPC returns array, but generateLink returns single object

profiles.email is denormalized from auth.users.email (with sync trigger) — auth.users isn't reachable via PostgREST

14. What to say in a new session
Paste this document, then:

"Help me build the [module]. RPCs, schemas, queries, actions, page, components. Follow §6 and §9 exactly."

The assistant has everything needed from this doc: data model, RPC conventions, RPC inventory (including what exists vs what to build), UI conventions, Base UI gotchas, feature folder structure, and the step-by-step playbook.

For specific tasks: "build the CRM companies list + create form" or "build the delivery requests inbox" — no further context needed.