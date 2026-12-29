import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb, mutateDb, uid, getUserVehicles } from "@/lib/store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDb();
  return NextResponse.json({ vehicles: getUserVehicles(db, user.id) });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { registrationNumber, type, brandModel, color } = body;
  if (!registrationNumber || !type || !brandModel || !color) return NextResponse.json({ error: "All vehicle fields are required." }, { status: 400 });
  const vehicle = await mutateDb((db) => {
    const exists = db.vehicles.find((v) => v.registrationNumber.toLowerCase() === String(registrationNumber).toLowerCase());
    if (exists) return null;
    const v = { id: uid("v"), userId: user.id, registrationNumber: String(registrationNumber).toUpperCase(), type, brandModel, color, status: "approved" as const };
    db.vehicles.push(v);
    db.notifications.push({ id: uid("n"), userId: user.id, type: "vehicle", message: `Vehicle ${v.registrationNumber} registered.`, read: false, createdAt: new Date().toISOString() });
    return v;
  });
  if (!vehicle) return NextResponse.json({ error: "Vehicle already registered." }, { status: 409 });
  return NextResponse.json({ ok: true, vehicle });
}
