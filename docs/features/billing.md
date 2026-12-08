# Billing

**Status: not built.** The `features/billing/` directory is empty. There are no invoice/payment pages, billing actions, webhook handlers, or billing queries in the app.

## What exists

- Invoice and payment data types, statuses, and supporting tables appear in the generated database schema.
- The admin navigation declares invoices and payments.
- Dashboard billing figures are mock values from `lib/mock/dashboard.ts`.

No Paystack integration or working payment/invoice flow is present in the checked-in application files. The existing schema shape is not proof of a configured payment provider.

## Before building

Define invoice lifecycle and payment reconciliation behavior, verify database-side functions, then implement the routes and server-side operations. Treat payment callbacks as untrusted input and document their verification requirements.

See the [database reference](../database.md).

