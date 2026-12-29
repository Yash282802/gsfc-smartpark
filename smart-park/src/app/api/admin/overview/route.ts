import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb, locationAvailability } from "@/lib/store";

export async function GET() {
  const user = await getSessionUser();
  if (!user || (user.role !== "admin" && user.role !== "security")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDb();
  const locations = db.locations.map((l) => ({ ...l, reserved: locationAvailability(db, l.id, "reserved"), quick: locationAvailability(db, l.id, "quick") }));
  const stats = {
    totalSlots: db.slots.length,
    available: db.slots.filter((s)=>s.status==="available").length,
    occupied: db.slots.filter((s)=>s.status==="occupied").length,
    blocked: db.slots.filter((s)=>s.status==="blocked").length,
    reservations: db.bookings.filter((b)=>b.category==="reserved").length,
    quickAllocations: db.bookings.filter((b)=>b.category==="quick").length,
    activeSessions: db.sessions.filter((s)=>s.status==="active").length,
  };
  return NextResponse.json({ stats, locations, recentLogs: db.securityLogs.slice(-10).reverse(), bookings: db.bookings.slice(-10).reverse() });
}
