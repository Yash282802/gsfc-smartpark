import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { mutateDb, createBooking, allocateQuickSlot, readDb, getUserBookings, getLocation } from "@/lib/store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDb();
  const bookings = getUserBookings(db, user.id).map((b) => {
    const slot = db.slots.find((s) => s.id === b.slotId);
    const loc = getLocation(db, b.locationId);
    const v = db.vehicles.find((x) => x.id === b.vehicleId);
    return { ...b, slotNumber: slot?.slotNumber, locationName: loc?.name, vehicleReg: v?.registrationNumber };
  });
  return NextResponse.json({ bookings });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { locationId, vehicleId, category, date, startTime, endTime, slotId } = body;
  if (!locationId || !vehicleId || !category) return NextResponse.json({ error: "Missing required fields." }, { status: 400 });

  const result = await mutateDb((db) => {
    const vehicle = db.vehicles.find((v) => v.id === vehicleId && v.userId === user.id);
    if (!vehicle) return { ok: false as const, error: "Vehicle not found." };
    if (category === "quick") {
      const slot = allocateQuickSlot(db, locationId);
      if (!slot) return { ok: false as const, error: "No Quick Parking slots available at this location." };
      return createBooking(db, { userId: user.id, vehicleId, locationId, slotId: slot.id, category: "quick", date: date || new Date().toISOString().slice(0, 10) });
    }
    if (!slotId || !date || !startTime || !endTime) return { ok: false as const, error: "Missing reservation details." };
    if (startTime >= endTime) return { ok: false as const, error: "End time must be after start time." };
    return createBooking(db, { userId: user.id, vehicleId, locationId, slotId, category: "reserved", date, startTime, endTime });
  });

  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
  return NextResponse.json({ ok: true, booking: result.booking });
}
