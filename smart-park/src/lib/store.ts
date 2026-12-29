import { promises as fs } from "fs";
import path from "path";
import { seedDb, uid, bookingRef, qrToken, nowIso, type Db } from "./seed";
import type { Booking, BookingCategory, ParkingSlot } from "./types";

const DB_PATH =
  process.env.SMARTPARK_DB_PATH ||
  (process.env.AWS_EXECUTION_ENV ? path.join("/tmp", "smartpark-db.json") : path.join(process.cwd(), "data", "db.json"));

async function ensureDb(): Promise<Db> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw) as Db;
  } catch {
    const db = seedDb();
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
    return db;
  }
}

async function writeDb(db: Db) {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
}

export async function readDb() {
  return ensureDb();
}

export async function mutateDb<T>(fn: (db: Db) => T | Promise<T>): Promise<T> {
  const db = await ensureDb();
  const result = await fn(db);
  await writeDb(db);
  return result;
}

export function getUserByEmail(db: Db, email: string) {
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function getUser(db: Db, id: string) {
  return db.users.find((u) => u.id === id);
}

export function getUserVehicles(db: Db, userId: string) {
  return db.vehicles.filter((v) => v.userId === userId);
}

export function getLocation(db: Db, id: string) {
  return db.locations.find((l) => l.id === id);
}

export function getSlotsForLocation(db: Db, locationId: string, pool?: "reserved" | "quick") {
  return db.slots.filter((s) => s.locationId === locationId && (!pool || s.pool === pool));
}

export function getBooking(db: Db, id: string) {
  return db.bookings.find((b) => b.id === id);
}

export function getBookingByToken(db: Db, token: string) {
  return db.bookings.find((b) => b.qrToken === token);
}

export function getUserBookings(db: Db, userId: string) {
  return db.bookings.filter((b) => b.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function overlaps(aStart?: string, aEnd?: string, bStart?: string, bEnd?: string) {
  const as = aStart || "00:00";
  const ae = aEnd || "23:59";
  const bs = bStart || "00:00";
  const be = bEnd || "23:59";
  return !(ae <= bs || as >= be);
}

export function isReservedSlotAvailable(db: Db, slotId: string, date: string, startTime: string, endTime: string) {
  return !db.bookings.some((b) =>
    b.slotId === slotId &&
    b.category === "reserved" &&
    b.date === date &&
    ["CONFIRMED", "CHECKED_IN", "PENDING"].includes(b.status) &&
    overlaps(startTime, endTime, b.startTime, b.endTime)
  );
}

export function slotDisplayStatus(db: Db, slot: ParkingSlot, date?: string, startTime?: string, endTime?: string) {
  if (slot.status === "blocked") return "blocked" as const;
  if (slot.pool === "quick") {
    if (slot.status === "occupied") return "occupied" as const;
    return "available" as const;
  }
  // reserved pool: blocked handled; availability depends on selected window
  if (date && startTime && endTime) {
    return isReservedSlotAvailable(db, slot.id, date, startTime, endTime) ? "available" as const : "reserved" as const;
  }
  // no window selected: show if any active future/current booking exists today? keep simple: available unless blocked
  return "available" as const;
}

export function createBooking(db: Db, input: {
  userId: string; vehicleId: string; locationId: string; slotId: string;
  category: BookingCategory; date: string; startTime?: string; endTime?: string;
}): { ok: true; booking: Booking } | { ok: false; error: string } {
  const slot = db.slots.find((s) => s.id === input.slotId);
  if (!slot) return { ok: false, error: "Slot not found." };
  if (slot.locationId !== input.locationId) return { ok: false, error: "Slot does not belong to location." };
  if (slot.pool !== (input.category === "reserved" ? "reserved" : "quick")) return { ok: false, error: "Slot pool mismatch." };
  if (slot.status === "blocked") return { ok: false, error: "Slot is blocked." };

  if (input.category === "reserved") {
    if (!input.date || !input.startTime || !input.endTime) return { ok: false, error: "Missing reservation details." };
    if (!isReservedSlotAvailable(db, slot.id, input.date, input.startTime, input.endTime)) {
      return { ok: false, error: "Slot already reserved for this time." };
    }
  } else {
    if (slot.status !== "available") return { ok: false, error: "Slot is not available." };
  }

  const booking: Booking = {
    id: uid("b"),
    ref: bookingRef(),
    userId: input.userId,
    vehicleId: input.vehicleId,
    locationId: input.locationId,
    slotId: input.slotId,
    category: input.category,
    date: input.date,
    startTime: input.startTime,
    endTime: input.endTime,
    status: "CONFIRMED",
    qrToken: qrToken(),
    createdAt: nowIso(),
  };
  if (input.category === "quick") slot.status = "occupied";
  db.bookings.push(booking);
  db.notifications.push({ id: uid("n"), userId: input.userId, type: "booking", message: `Booking ${booking.ref} confirmed for slot ${slot.slotNumber}.`, read: false, createdAt: nowIso() });
  return { ok: true, booking };
}

export function allocateQuickSlot(db: Db, locationId: string): ParkingSlot | null {
  return db.slots.find((s) => s.locationId === locationId && s.pool === "quick" && s.status === "available") ?? null;
}

export function releaseSlot(db: Db, slotId: string) {
  const slot = db.slots.find((s) => s.id === slotId);
  if (slot && slot.status !== "blocked" && slot.pool === "quick") slot.status = "available";
  // reserved slots remain available by schedule; no permanent status change
}

export { uid, bookingRef, qrToken, nowIso, locationAvailability } from "./seed";
