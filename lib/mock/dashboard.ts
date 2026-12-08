// src/lib/mock/dashboard.ts
// TEMPORARY mock data. Replace with real queries in the same shapes.
export const mockStaff = { name: "Jayson Baloyi", email: "jayson@monostudios.co.za", role: "Owner" };
export const mockClient = { name: "Thandi Mokoena", email: "thandi@mokoenaplumbing.co.za", role: "Client" };
export const mockOrgs = [
  { id: "org-1", name: "Mokoena Plumbing" },
  { id: "org-2", name: "Mokoena Tiling" },
];

export const adminMock = {
  stats: { newLeads: 4, openRequests: 7, activeProjects: 5, unpaid: { count: 3, totalCents: 1139900 } },
  leads: [
    { id: "l1", name: "Thandi Mokoena", company: "Mokoena Plumbing", status: "new", createdAt: "2026-12-07" },
    { id: "l2", name: "Pieter van Wyk", company: "VW Attorneys", status: "contacted", createdAt: "2026-12-05" },
    { id: "l3", name: "Aisha Khan", company: null, status: "qualified", createdAt: "2026-12-03" },
  ],
  requests: [
    { id: "r1", title: "Update opening hours on site", status: "open", createdAt: "2026-12-07" },
    { id: "r2", title: "Contact form not sending", status: "in_progress", createdAt: "2026-12-06" },
    { id: "r3", title: "Add team member photo", status: "open", createdAt: "2026-12-02" },
  ],
  activity: [
    { id: "a1", title: "Invoice MS-2026-0012 paid", detail: "Mokoena Plumbing", at: "Today, 09:41" },
    { id: "a2", title: "New lead from the project planner", detail: "VW Attorneys", at: "Yesterday, 16:20" },
    { id: "a3", title: "Request moved to in progress", detail: "Contact form not sending", at: "Yesterday, 11:05" },
  ],
};

export const portalMock = {
  openRequests: 2,
  projects: [
    { id: "p1", name: "Company website", status: "build", dueOn: "2027-01-20" },
    { id: "p2", name: "Brand identity", status: "review", dueOn: "2027-02-03" },
  ],
  invoices: [
    { id: "i1", number: "MS-2026-0012", status: "sent", amountCents: 424900, dueOn: "2026-12-20" },
    { id: "i2", number: "MS-2026-0009", status: "paid", amountCents: 499900, dueOn: "2026-11-10" },
    { id: "i3", number: "MS-2026-0007", status: "overdue", amountCents: 65000, dueOn: "2026-11-30" },
  ],
  activity: [
    { id: "a1", title: "Homepage design ready for review", detail: "Company website", at: "Today, 10:12" },
    { id: "a2", title: "Invoice MS-2026-0012 sent", detail: "R4,249 due 20 Dec", at: "Yesterday, 14:30" },
    { id: "a3", title: "Your request was marked done", detail: "Update footer links", at: "3 Dec, 09:05" },
  ],
};