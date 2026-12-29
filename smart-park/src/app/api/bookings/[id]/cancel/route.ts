import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { mutateDb, releaseSlot, nowIso, uid } from "@/lib/store";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const result = await mutateDb((db) => {
    const b = db.bookings.find((x) => x.id === id && x.userId === user.id);
    if (!b) return { ok: false as const, error: "Booking not found." };
    if (!["CONFIRMED", "PENDING"].includes(b.status)) return { ok: false as const, error: "Booking cannot be cancelled." };
    b.status = "CANCELLED";
    releaseSlot(db, b.slotId);
    db.notifications.push({ id: uid("n"), userId: user.id, type: "booking", message: `Booking ${b.ref} cancelled. Slot released.`, read: false, createdAt: nowIso() });
    return { ok: true as const };
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
