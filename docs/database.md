# Database reference

## Source and limits

This guide is based only on the checked-in [`types/database.types.ts`](../types/database.types.ts). It is a generated TypeScript snapshot of the Supabase `public` schema; this repository does **not** contain SQL migrations, schema DDL, RLS policy definitions, or function bodies. No live database was queried for this guide.

The type file confirms names and TypeScript shapes for tables, enums, and exposed functions. It cannot confirm which schema version is currently deployed, whether RLS is enabled, or what authorization a function performs. Check the database source of truth before relying on those details.

## Tables represented in the type snapshot

### Workspace and access

`organizations`, `profiles`, `memberships`, `membership_access`, `modules`, `role_presets`, `role_preset_access`, `organization_settings`, `invitations`, `audit_log`

### CRM

`companies`, `company_members`, `contacts`, `contact_consents`, `suppressions`, `lead_sources`, `pipelines`, `pipeline_stages`, `deals`, `deal_items`, `deal_stage_history`, `lost_reasons`, `activities`, `tasks`, `form_submissions`

### Delivery and files

`projects`, `project_milestones`, `requests`, `message_threads`, `messages`, `files`

### Billing

`invoices`, `invoice_items`, `payments`, `webhook_events`, `document_sequences`

### Website content/catalog

`services`, `service_packages`, `package_features`, `package_prices`, `hourly_rates`, `case_studies`, `case_study_metrics`, `case_study_technologies`, `technologies`, `testimonials`, `team_members`, `publishable_tables`

The presence of these table types does not mean that their app workflows are implemented. See the [feature status table](README.md#what-works-today).

## Exposed functions in the type snapshot

### Context and organization

`get_my_context`, `get_my_profile`, `get_org_name`, `create_organization`, `set_active_org`

### Authentication and invitations

`needs_password_change`, `mark_password_changed`, `create_invitation`, `accept_invitation`, `get_invitation_details`, `revoke_invitation`

### Team management

`list_org_members`, `list_org_invitations`, `list_org_companies`, `list_role_presets`, `create_role_preset`, `update_role_preset`, `delete_role_preset`, `set_member_role`, `set_member_status`, `set_member_access`

### CRM

`get_default_pipeline`, `list_companies`, `get_company`, `create_company`, `update_company`, `delete_company`, `bulk_delete_companies`, `bulk_assign_companies`, `assign_company_to_me`, `list_contacts`, `list_all_contacts`, `create_contact`, `update_contact`, `delete_contact`, `bulk_delete_contacts`, `list_deals`, `get_deal`, `create_deal`, `update_deal`, `move_deal`, `delete_deal`, `assign_deal_to_me`, `bulk_delete_deals`, `bulk_assign_deals`, `list_deal_items`, `add_deal_item`, `delete_deal_item`, `list_company_deals`, `list_activities`, `list_company_activities`, `create_activity`, `list_tasks`, `list_my_tasks`, `list_overdue_tasks`, `get_task`, `create_task`, `update_task`, `complete_task`, `reopen_task`, `delete_task`, `list_lead_sources`, `create_lead_source`, `update_lead_source`, `delete_lead_source`, `list_lost_reasons`, `create_lost_reason`, `update_lost_reason`, `delete_lost_reason`, `create_pipeline_stage`, `update_pipeline_stage`, `delete_pipeline_stage`, `reorder_pipeline_stages`, `crm_stats`, `list_form_submissions`, `mark_submission_spam`, and `convert_submission`.

The team, auth, and CRM code calls these functions in `features/team/`, `features/auth/`, `features/crm/`, and `lib/auth/`. The generated types include no delivery, billing, or CMS CRUD RPCs.

## Enum groups represented

- Access: `access_level` (`none`, `view`, `edit`, `manage`), `member_role` (`owner`, `admin`, `staff`), `member_status`, `client_role`
- Invitations: `invitation_kind`, `invitation_status`
- CRM: `lifecycle_stage`, `activity_type`, `deal_status`, `consent_purpose`, `consent_status`
- Delivery: `project_status`, `milestone_stage`, `request_type`, `request_status`, `request_priority`, `file_visibility`
- Billing: `invoice_status`, `payment_status`, `billing_type`, `billing_period`
- Content: `content_status`

See the generated type file for the exact values and field types.

## Regenerating types

The package script is:

```bash
npm run db:types
```

It invokes `supabase gen types typescript --linked` and writes `types/database.types.ts`. It therefore requires the Supabase CLI and a linked project. Review the resulting diff; never commit credentials or secrets.

There are no checked-in migration files under `supabase/` in this repository. Add or locate the database's canonical migration/schema source before making database changes; do not treat editing the generated TypeScript file as a database migration.

