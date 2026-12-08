# CRM

**Status: not built.** The `features/crm/` directory contains four empty files under `components/`; there are no CRM route pages or working CRM queries/actions in the current app.

## What exists

- CRM-oriented navigation links are declared in `config/nav.admin.ts` (pipeline, companies, contacts, tasks, inbox).
- CRM table and enum shapes exist in the generated [`database.types.ts`](../../types/database.types.ts), including companies, contacts, pipelines, deals, activities, and tasks.
- The admin dashboard displays illustrative lead/activity data from `lib/mock/dashboard.ts`.

These are schema types, nav definitions, and mock UI only; they do not implement CRM workflows or persist dashboard data.

## Before building

Confirm the database functions, validation rules, and authorization policy first. Add routes, feature queries/actions/schemas/components, wire only completed routes into navigation, and replace dashboard fixtures only after real CRM reads are available.

See the [database reference](../database.md) for the CRM-related table names.

