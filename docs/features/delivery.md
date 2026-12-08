# Delivery

**Status: not built.** The `features/delivery/` directory is empty, and there are no delivery route pages or feature-specific actions/queries.

## What exists

- Navigation entries for projects and requests in `config/nav.admin.ts`.
- Project, milestone, request, thread, message, and file types in the generated database schema.
- Mock request/project cards on the staff dashboard and mock project/request data on the client dashboard.

The current dashboard links and types do not provide functioning project, milestone, request, messaging, or file workflows.

## Before building

Design the staff and client authorization boundaries and verify the persistence API before adding the routes and feature logic. Do not connect internal messages/files to the portal without explicit visibility rules.

See the [database reference](../database.md) and [portal status](portal.md).

