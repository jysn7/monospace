// Module keys match the public.modules table in the database.
export const MODULES = ["crm", "delivery", "billing", "cms", "team", "settings"] as const;
export type ModuleKey = (typeof MODULES)[number];

export const ACCESS_LEVELS = ["none", "view", "edit", "manage"] as const;
export type AccessLevel = (typeof ACCESS_LEVELS)[number];
export const LEVEL_RANK: Record<AccessLevel, number> = { none: 0, view: 1, edit: 2, manage: 3 };

export type NavItem = {
  label: string;
  href: string;
  icon: number;
  exact?: boolean;
  badge?: string | number;
  access?: { module: ModuleKey; level: AccessLevel };
};

export type NavGroup = { title?: string; items: NavItem[] };