import type { NavGroup } from "./modules";

export const adminNav: NavGroup[] = [
  { items: [{ label: "Dashboard", href: "/admin", icon: 0, exact: true }] },
  {
    title: "CRM",
    items: [
      { label: "Pipeline", href: "/admin/crm/pipeline", icon: 2, access: { module: "crm", level: "view" } },
      { label: "Companies", href: "/admin/crm/companies", icon: 3, access: { module: "crm", level: "view" } },
      { label: "Contacts", href: "/admin/crm/contacts", icon: 7, access: { module: "crm", level: "view" } },
      { label: "Tasks", href: "/admin/crm/tasks", icon: 1, access: { module: "crm", level: "view" } },
      { label: "Activity", href: "/admin/crm/activities", icon: 4, access: { module: "crm", level: "view" } },
      { label: "Inbox", href: "/admin/crm/inbox", icon: 4, access: { module: "crm", level: "view" } },
      { label: "CRM settings", href: "/admin/crm/settings", icon: 0, access: { module: "crm", level: "manage" } },
    ],
  },
  {
    title: "Delivery",
    items: [
      { label: "Projects", href: "/admin/delivery/projects", icon: 1, access: { module: "delivery", level: "view" } },
      { label: "Requests", href: "/admin/delivery/requests", icon: 7, access: { module: "delivery", level: "view" } },
    ],
  },
  {
    title: "Billing",
    items: [
      { label: "Invoices", href: "/admin/billing/invoices", icon: 4, access: { module: "billing", level: "view" } },
      { label: "Payments", href: "/admin/billing/payments", icon: 5, access: { module: "billing", level: "view" } },
    ],
  },
  {
    title: "Website content",
    items: [
      { label: "Packages", href: "/admin/content/packages", icon: 5, access: { module: "cms", level: "view" } },
      { label: "Services", href: "/admin/content/services", icon: 6, access: { module: "cms", level: "view" } },
      { label: "Case studies", href: "/admin/content/case-studies", icon: 1, access: { module: "cms", level: "view" } },
      { label: "Testimonials", href: "/admin/content/testimonials", icon: 3, access: { module: "cms", level: "view" } },
      { label: "Team page", href: "/admin/content/team", icon: 7, access: { module: "cms", level: "view" } },
      { label: "Media", href: "/admin/content/media", icon: 2, access: { module: "cms", level: "view" } },
    ],
  },
  {
    title: "Studio",
    items: [
      { label: "Staff & access", href: "/admin/team", icon: 3, access: { module: "team", level: "manage" } },
      { label: "Settings", href: "/admin/settings", icon: 0, access: { module: "settings", level: "view" } },
    ],
  },
];