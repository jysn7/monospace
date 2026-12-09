# CRM

**Status: implemented** for staff-facing CRM workflows.

## Routes

- `/admin/crm/pipeline` — deal pipeline, stage movement, deal detail, lost reasons, and deal creation.
- `/admin/crm/companies` — searchable/filterable company list, bulk operations, CSV import, and company creation.
- `/admin/crm/companies/[id]` — company detail, contacts, deals, activities, editing, assignment, and deletion.
- `/admin/crm/contacts` — organization-wide contact list with search and company/primary filters.
- `/admin/crm/tasks` — all tasks, assigned tasks, overdue tasks, and task CRUD.
- `/admin/crm/activities` — filterable organization activity feed.
- `/admin/crm/inbox` — form-submission inbox, spam handling, and submission conversion.
- `/admin/crm/settings` — lead sources, lost reasons, and pipeline-stage configuration.

Every CRM route requires the `crm` module with at least `view`; CRM settings additionally requires `manage`. Route guards and organization selection use `requireStaff` and the active-org cookie.

## Implementation

- `features/crm/queries.ts` contains organization-scoped reads and typed row shapes.
- `features/crm/actions.ts` contains validated `"use server"` mutations that call CRM RPCs and revalidate affected routes.
- `features/crm/schemas.ts` validates action inputs with Zod.
- `features/crm/components/` contains the feature-specific tables, sheets, filters, pipeline UI, and settings editors.

Mutations include company/contact/deal/task CRUD, bulk operations, assignment, pipeline moves, lead-source and lost-reason management, pipeline-stage reordering, activity creation, and form-submission handling.

## Data and authorization

CRM reads and writes use Supabase RPCs exposed in the generated database snapshot. The implementation does not demonstrate the deployed database's authorization policy; route access and database function permissions must both be configured correctly. `crm_stats` supplies CRM summary data to the feature implementation, while the admin dashboard currently remains mock-backed.

See the [database reference](../database.md) for the CRM tables and exposed functions.

