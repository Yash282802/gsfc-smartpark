import { NextResponse } from "next/server";
import { readDb, getUserByEmail } from "@/lib/store";
import { setSession, roleHome } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, password } = await req.json().catch(() => ({}));
  if (!email || !password) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  const db = await readDb();
  const user = getUserByEmail(db, email);
  if (!user || user.password !== password) return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  await setSession(user.id);
  return NextResponse.json({ ok: true, role: user.role, redirect: roleHome(user.role), user: { id: user.id, name: user.name, role: user.role, email: user.email } });
}
