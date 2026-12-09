# Team and access

**Status: implemented** for staff/member management and invitations.

## Where it lives

- Route: `app/(admin)/admin/team/page.tsx`
- Feature server logic: `features/team/actions.ts`, `features/team/queries.ts`, `features/team/schemas.ts`
- UI: `features/team/components/`
- Access context and guards: `lib/auth/`, `hooks/use-access.ts`

## Implemented behavior

- List members, pending/history invitations, companies available for client invites, and role presets.
- Invite staff and client users; generate Supabase auth links and send email with Resend.
- Revoke invitations.
- Change a staff member's role, active/disabled status, and module access.
- Create, edit, and delete reusable role presets.
- Switch active organization using an RPC plus an active-org cookie.

The team page requires `team: manage`. Server actions validate inputs with Zod and call typed Supabase RPCs. The database function is responsible for enforcing its own authorization rules; the client UI alone is not a security boundary.

## Access vocabulary in the app

- Staff roles: `owner`, `admin`, `staff`.
- Client roles: `client_admin`, `client_user`.
- Module levels: `none`, `view`, `edit`, `manage`.

The app context distinguishes staff memberships from client-company memberships. Avoid treating a client role as a staff role.

## RPCs used here

`list_org_members`, `list_org_invitations`, `list_org_companies`, `list_role_presets`, `create_invitation`, `revoke_invitation`, `set_member_role`, `set_member_status`, `set_member_access`, `create_role_preset`, `update_role_preset`, `delete_role_preset`, `set_active_org`, `get_org_name`, `get_my_profile`

## Notes for maintainers

- Invitation tokens are returned by `create_invitation` and passed into link generation; handle them only on the server.
- Resend is required for delivery of invitation email.
- Module access keys are `crm`, `delivery`, `billing`, `cms`, `team`, and `settings`; see [development guide](../development.md#module-key-consistency-note).
- Client invitation flow exists, but the client portal's business workflows remain unbuilt; see [portal status](portal.md).

