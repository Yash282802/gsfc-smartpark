import { cookies } from "next/headers";
import { getUser, readDb } from "./store";
import type { Role, User } from "./types";

const COOKIE = "sp_session";

export async function getSessionUser(): Promise<User | null> {
  const store = await cookies();
  const id = store.get(COOKIE)?.value;
  if (!id) return null;
  const db = await readDb();
  return getUser(db, id) ?? null;
}

export async function setSession(userId: string) {
  const store = await cookies();
  store.set(COOKIE, userId, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE);
}

export function roleHome(role: Role) {
  switch (role) {
    case "student":
    case "staff":
      return "/dashboard";
    case "security":
      return "/security";
    case "admin":
      return "/admin";
  }
}
