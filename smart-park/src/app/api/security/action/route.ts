import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { mutateDb, uid, nowIso, releaseSlot } from "@/lib/store";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "security" && user.role !== "admin")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { bookingId, action, note } = await req.json().catch(() => ({}));
  if (!bookingId || !["check_in", "check_out", "reject"].includes(action)) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const result = await mutateDb((db) => {
    const b = db.bookings.find((x) => x.id === bookingId);
    if (!b) return { ok: false as const, error: "Booking not found." };
    const slot = db.slots.find((s) => s.id === b.slotId);
    if (action === "check_in") {
      if (b.status !== "CONFIRMED") return { ok: false as const, error: "Booking is not eligible for check-in." };
      b.status = "CHECKED_IN";
      db.sessions.push({ id: uid("sess"), bookingId: b.id, entryTime: nowIso(), checkedInBy: user.id, status: "active" });
      if (slot) slot.status = "occupied";
      db.notifications.push({ id: uid("n"), userId: b.userId, type: "entry", message: `Entry verified for ${b.ref} at slot ${slot?.slotNumber || ""}.`, read: false, createdAt: nowIso() });
    } else if (action === "check_out") {
      if (b.status !== "CHECKED_IN") return { ok: false as const, error: "Booking is not checked in." };
      b.status = "COMPLETED";
      const sess = db.sessions.find((s) => s.bookingId === b.id && s.status === "active");
      if (sess) { sess.exitTime = nowIso(); sess.checkedOutBy = user.id; sess.status = "completed"; }
      releaseSlot(db, b.slotId);
      db.notifications.push({ id: uid("n"), userId: b.userId, type: "exit", message: `Exit recorded for ${b.ref}. Slot ${slot?.slotNumber || ""} released.`, read: false, createdAt: nowIso() });
    } else {
      if (!["CONFIRMED", "PENDING"].includes(b.status)) return { ok: false as const, error: "Booking cannot be rejected." };
      b.status = "CANCELLED";
      releaseSlot(db, b.slotId);
      db.notifications.push({ id: uid("n"), userId: b.userId, type: "security", message: `Booking ${b.ref} was rejected at gate.${note ? " " + note : ""}`, read: false, createdAt: nowIso() });
    }
    db.securityLogs.push({ id: uid("log"), securityUserId: user.id, bookingId: b.id, action, note, timestamp: nowIso() });
    return { ok: true as const, status: b.status };
  });

  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true, status: result.status });
}
