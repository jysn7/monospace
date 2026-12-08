import { cookies } from "next/headers";

const KEY = "active_org";

export async function activeOrgCookie() {
  return (await cookies()).get(KEY)?.value ?? null;
}

export async function setActiveOrgCookie(id: string) {
  (await cookies()).set(KEY, id, { path: "/", httpOnly: true, sameSite: "lax" });
}