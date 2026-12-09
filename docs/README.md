# Developer documentation

This documentation is based on the source files in this repository. It distinguishes working application flows from database shapes, navigation placeholders, and mock dashboards.

## Start here

- [Project context](context.md) — a short orientation and current implementation status.
- [Development guide](development.md) — folder structure, naming, and implementation conventions.
- [Database reference](database.md) — tables and RPCs represented in the generated TypeScript schema.

## Feature guides

| Feature | Guide | Current state |
| --- | --- | --- |
| Authentication | [Auth](features/auth.md) | Working flows in the app |
| Team and access | [Team](features/team.md) | Working staff/team management |
| CRM | [CRM](features/crm.md) | Working company, contact, pipeline, task, activity, inbox, and settings workflows |
| Delivery | [Delivery](features/delivery.md) | Not built; no feature implementation |
| Billing | [Billing](features/billing.md) | Not built; no feature implementation |
| Content management | [CMS/content](features/cms.md) | Not built; no feature implementation |
| Client portal | [Portal](features/portal.md) | Shell and mock dashboard only |
| Dashboards | [Admin and portal dashboards](features/dashboard.md) | UI uses mock data |

## Keeping docs accurate

Update the relevant feature page when adding a route, action, query, or user-facing workflow. Update [database.md](database.md) only after checking in the corresponding database source or regenerating the schema types. Call out incomplete work rather than describing navigation or tables as delivered functionality.

