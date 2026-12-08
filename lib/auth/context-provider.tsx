// src/lib/auth/context-provider.tsx
"use client";

import React, { createContext, useContext } from "react";

export type AccessLevel = "none" | "view" | "edit" | "manage";
export type AccessMap = Record<string, AccessLevel>;

export type StaffOrg = {
  membership_id: string;
  organization_id: string;
  organization_name: string;
  organization_slug: string;
  role: "owner" | "admin" | "staff";
  job_title: string | null;
  access: AccessMap;
};

export type ClientOrg = {
  company_id: string;
  company_name: string;
  organization_id: string;
  role: "client_admin" | "client_user";
};

type AccessContextValue = {
  userId: string;
  profile: { id: string; full_name: string; avatar_url: string | null };
  staff: StaffOrg[];
  client: ClientOrg[];
  currentOrgId: string | null;
  access: AccessMap;
  can: (module: string, level?: AccessLevel) => boolean;
};

const AccessContext = createContext<AccessContextValue | null>(null);

const rank: Record<AccessLevel, number> = { none: 0, view: 1, edit: 2, manage: 3 };

export function AccessProvider({
  value,
  children,
}: {
  value: Omit<AccessContextValue, "can">;
  children: React.ReactNode;
}) {
  const can = (module: string, level: AccessLevel = "view") => {
    const current = value.staff.find((s) => s.organization_id === value.currentOrgId);
    if (!current) return false;
    if (current.role === "owner" || current.role === "admin") return true;
    return rank[current.access[module] ?? "none"] >= rank[level];
  };
  return (
    <AccessContext.Provider value={{ ...value, can }}>
      {children}
    </AccessContext.Provider>
  );
}

export function useAccessContext() {
  const ctx = useContext(AccessContext);
  if (!ctx) throw new Error("useAccessContext must be used within AccessProvider");
  return ctx;
}

export function useAccess() {
  return useAccessContext().access;
}

export function useCurrentOrg() {
  const { staff, currentOrgId } = useAccessContext();
  return staff.find((s) => s.organization_id === currentOrgId);
}

export function useHasAccess(module: string, level: AccessLevel = "view") {
  return useAccessContext().can(module, level);
}