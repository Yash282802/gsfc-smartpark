import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb, mutateDb } from "@/lib/store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDb();
  const notifications = db.notifications.filter((n) => n.userId === user.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ notifications });
}

export async function POST() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await mutateDb((db) => { db.notifications.filter((n) => n.userId === user.id).forEach((n) => (n.read = true)); });
  return NextResponse.json({ ok: true });
}
