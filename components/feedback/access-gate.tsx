"use client";

import React from "react";
import { useAccess } from "@/hooks/use-access";
import type { AccessLevel, ModuleKey } from "@/config/modules";

export function AccessGate({
  module,
  level = "view",
  fallback = null,
  children,
}: {
  module: ModuleKey;
  level?: AccessLevel;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { can } = useAccess();
  return <>{can(module, level) ? children : fallback}</>;
}