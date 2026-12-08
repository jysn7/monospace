# Dashboards

**Status: UI implemented with mock data; not connected to live feature queries.**

## Staff dashboard

`app/(admin)/admin/page.tsx` presents summary cards, latest leads, requests, and activity. It reads `adminMock` from `lib/mock/dashboard.ts`; access gates hide widgets based on the current access context, but the displayed data itself is not loaded from CRM, delivery, or billing.

## Client dashboard

`app/(portal)/portal/page.tsx` presents project, invoice, request, and activity summaries from `portalMock` in the same mock module. Linked details and request-creation routes are not present in the repository.

## When replacing fixtures

Load real data in server components through feature queries, enforce per-organization/company access on the server, and remove mock fixtures from the relevant view only when the replacement workflows exist. Do not use mock values as a baseline for real billing or client data.

Related guides: [CRM](crm.md), [Delivery](delivery.md), [Billing](billing.md), [Portal](portal.md).

