import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { mutateDb } from "@/lib/store";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slotId, status } = await req.json().catch(() => ({}));
  if (!slotId || !["available", "blocked"].includes(status)) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const result = await mutateDb((db) => {
    const slot = db.slots.find((s) => s.id === slotId);
    if (!slot) return { ok: false as const, error: "Slot not found." };
    if (slot.status === "occupied" && status === "blocked") return { ok: false as const, error: "Cannot block an occupied slot." };
    slot.status = status;
    return { ok: true as const };
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
