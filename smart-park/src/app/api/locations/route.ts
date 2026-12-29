import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";
import { locationAvailability } from "@/lib/seed";

export async function GET() {
  const db = await readDb();
  const locations = db.locations.map((l) => ({
    ...l,
    reserved: locationAvailability(db, l.id, "reserved"),
    quick: locationAvailability(db, l.id, "quick"),
  }));
  return NextResponse.json({ locations });
}
