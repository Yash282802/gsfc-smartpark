import { NextResponse } from "next/server";
import { readDb, getLocation, getSlotsForLocation, slotDisplayStatus } from "@/lib/store";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const url = new URL(req.url);
  const date = url.searchParams.get("date") || undefined;
  const startTime = url.searchParams.get("startTime") || undefined;
  const endTime = url.searchParams.get("endTime") || undefined;
  const db = await readDb();
  const loc = getLocation(db, id);
  if (!loc) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const slots = getSlotsForLocation(db, id).map((s) => ({
    ...s,
    displayStatus: slotDisplayStatus(db, s, date, startTime, endTime),
  }));
  return NextResponse.json({ location: loc, slots });
}
