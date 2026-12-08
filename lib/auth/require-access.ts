import { redirect } from "next/navigation";
import { getContext } from "./get-context";

const rank = { none: 0, view: 1, edit: 2, manage: 3 } as const;
type Level = keyof typeof rank;

export async function requireContext() {
  const ctx = await getContext();
  if (!ctx) redirect("/login");
  return ctx;
}

/** Any staff membership — use in the root admin layout. */
export async function requireAnyStaff() {
  const ctx = await requireContext();
  if (ctx.staff.length === 0) redirect("/forbidden");
  return ctx;
}

/** Module-scoped guard — use in per-route layouts/pages. */
export async function requireStaff(module: string, level: Level = "view") {
  const ctx = await requireAnyStaff();
  const has = ctx.staff.some((s) =>
    s.role === "owner" || s.role === "admin"
      ? true
      : rank[(s.access[module] ?? "none") as Level] >= rank[level]
  );
  if (!has) redirect("/forbidden");
  return ctx;
}

export async function requireClient() {
  const ctx = await requireContext();
  if (ctx.client.length === 0) redirect("/forbidden");
  return ctx;
}