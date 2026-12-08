# Content management

**Status: not built.** The `features/cms/` directory is empty. There are no content-management routes or feature queries/actions/components.

## What exists

- Navigation links for packages, services, case studies, testimonials, team page, and media are declared in `config/nav.admin.ts`.
- Related catalog/content tables and `content_status` appear in the generated database types.
- The module is called `content` in `config/modules.ts` and `config/nav.admin.ts`, but `cms` in `features/team/components/module-access.tsx`. Verify the database's expected key before implementing access control; see the [development guide](../development.md#module-key-consistency-note).

The navigation is not a working editor, and the type snapshot does not establish a publish workflow.

## Before building

Confirm publication semantics, media storage behavior, and the canonical module key. Implement server-side reads/writes and authorization before treating these links as available functionality.

See the [database reference](../database.md).

