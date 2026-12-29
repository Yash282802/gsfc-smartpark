import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb, getLocation } from "@/lib/store";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const db = await readDb();
  const b = db.bookings.find((x) => x.id === id);
  if (!b || (b.userId !== user.id && user.role !== "admin" && user.role !== "security")) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const slot = db.slots.find((s) => s.id === b.slotId);
  const loc = getLocation(db, b.locationId);
  const v = db.vehicles.find((x) => x.id === b.vehicleId);
  const owner = db.users.find((u) => u.id === b.userId);
  return NextResponse.json({ booking: { ...b, slotNumber: slot?.slotNumber, locationName: loc?.name, vehicleReg: v?.registrationNumber, vehicleType: v?.type, ownerName: owner?.name } });
}
