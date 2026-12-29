import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb } from "@/lib/store";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "security" && user.role !== "admin")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { token } = await req.json().catch(() => ({}));
  if (!token) return NextResponse.json({ error: "QR token or booking reference is required." }, { status: 400 });
  const db = await readDb();
  const booking = db.bookings.find((b) => b.qrToken === token || b.ref.toLowerCase() === String(token).toLowerCase());
  if (!booking) return NextResponse.json({ valid: false, error: "Invalid QR pass." });
  const slot = db.slots.find((s) => s.id === booking.slotId);
  const loc = db.locations.find((l) => l.id === booking.locationId);
  const vehicle = db.vehicles.find((v) => v.id === booking.vehicleId);
  const owner = db.users.find((u) => u.id === booking.userId);
  const session = db.sessions.find((s) => s.bookingId === booking.id);
  const valid = ["CONFIRMED", "CHECKED_IN"].includes(booking.status);
  return NextResponse.json({
    valid,
    booking: { ...booking, slotNumber: slot?.slotNumber, locationName: loc?.name, vehicleReg: vehicle?.registrationNumber, vehicleType: vehicle?.type, ownerName: owner?.name },
    session,
    message: valid ? "Booking verified." : `Pass not valid (${booking.status.toLowerCase()}).`,
  });
}
