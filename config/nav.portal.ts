import type { NavGroup } from "./modules";

export const portalNav: NavGroup[] = [
  { items: [{ label: "Dashboard", href: "/portal", icon: 0, exact: true }] },
  {
    title: "Work",
    items: [
      { label: "Requests", href: "/portal/requests", icon: 2 },
      { label: "Files", href: "/portal/files", icon: 6 },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Invoices", href: "/portal/invoices", icon: 4 },
      { label: "Services", href: "/portal/services", icon: 5 },
    ],
  },
];