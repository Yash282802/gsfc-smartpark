import type {
  Booking,
  Notification,
  ParkingLocation,
  ParkingSession,
  ParkingSlot,
  SecurityLog,
  SlotPool,
  User,
  Vehicle,
} from "./types";

export interface Db {
  users: User[];
  vehicles: Vehicle[];
  locations: ParkingLocation[];
  slots: ParkingSlot[];
  bookings: Booking[];
  sessions: ParkingSession[];
  notifications: Notification[];
  securityLogs: SecurityLog[];
}

const now = () => new Date().toISOString();
const id = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;
const ref = () => `SP-${Date.now().toString(36).toUpperCase().slice(-6)}`;
const token = () => crypto.randomUUID ? crypto.randomUUID() : id("qr") + id("t");

function makeSlots(loc: ParkingLocation): ParkingSlot[] {
  const slots: ParkingSlot[] = [];
  for (let i = 1; i <= loc.reservedCapacity; i++) {
    slots.push({
      id: `${loc.code}-R-${i}`,
      locationId: loc.id,
      slotNumber: `R-${String(i).padStart(2, "0")}`,
      pool: "reserved",
      status: "available",
    });
  }
  for (let i = 1; i <= loc.quickCapacity; i++) {
    slots.push({
      id: `${loc.code}-Q-${i}`,
      locationId: loc.id,
      slotNumber: `Q-${String(i).padStart(2, "0")}`,
      pool: "quick",
      status: "available",
    });
  }
  return slots;
}

const locations: ParkingLocation[] = [
  { id: "loc_sot", name: "SOT Parking", code: "SOT", totalCapacity: 60, reservedCapacity: 36, quickCapacity: 24, map: { x: 28, y: 32 } },
  { id: "loc_anviksha", name: "Anviksha Parking", code: "ANV", totalCapacity: 50, reservedCapacity: 30, quickCapacity: 20, map: { x: 58, y: 26 } },
  { id: "loc_anganva", name: "Anganva Parking", code: "ANG", totalCapacity: 40, reservedCapacity: 24, quickCapacity: 16, map: { x: 72, y: 52 } },
  { id: "loc_hostel", name: "Girls Hostel Parking", code: "GHP", totalCapacity: 30, reservedCapacity: 18, quickCapacity: 12, map: { x: 22, y: 68 } },
  { id: "loc_sos", name: "SOS Parking", code: "SOS", totalCapacity: 45, reservedCapacity: 27, quickCapacity: 18, map: { x: 48, y: 62 } },
];

function seedSlots(): ParkingSlot[] {
  const all = locations.flatMap(makeSlots);
  // deterministic demo occupancy
  const occupy = ["SOT-R-3", "SOT-R-7", "SOT-Q-2", "ANV-R-1", "ANV-Q-5", "ANG-R-4", "GHP-Q-1", "SOS-R-10", "SOS-R-11", "SOS-Q-3"];
  const block = ["SOT-R-12", "ANV-Q-9", "ANG-R-15"];
  for (const s of all) {
    if (occupy.includes(s.id)) s.status = "occupied";
    if (block.includes(s.id)) s.status = "blocked";
  }
  return all;
}

const seedUsers: User[] = [
  { id: "u_student", name: "Aarav Patel", email: "aarav@gsfcuniversity.ac.in", universityId: "24GSFC001", role: "student", department: "SOT", semester: "4", contact: "9000000001", password: "demo123" },
  { id: "u_staff", name: "Prof. Mehta", email: "mehta@gsfcuniversity.ac.in", universityId: "GSFC-F-12", role: "staff", department: "SOT", contact: "9000000002", password: "demo123" },
  { id: "u_security", name: "Ramesh Singh", email: "security@gsfcuniversity.ac.in", role: "security", contact: "9000000003", password: "demo123" },
  { id: "u_admin", name: "Admin", email: "admin@gsfcuniversity.ac.in", role: "admin", contact: "9000000004", password: "demo123" },
];

const seedVehicles: Vehicle[] = [
  { id: "v1", userId: "u_student", registrationNumber: "GJ-06-AB-1234", type: "two-wheeler", brandModel: "Honda Activa", color: "White", status: "approved" },
  { id: "v2", userId: "u_student", registrationNumber: "GJ-06-CD-5678", type: "four-wheeler", brandModel: "Hyundai i20", color: "Blue", status: "approved" },
  { id: "v3", userId: "u_staff", registrationNumber: "GJ-06-EF-9012", type: "four-wheeler", brandModel: "Maruti Baleno", color: "Grey", status: "approved" },
];

export function seedDb(): Db {
  return {
    users: seedUsers,
    vehicles: seedVehicles,
    locations,
    slots: seedSlots(),
    bookings: [],
    sessions: [],
    notifications: [
      { id: id("n"), userId: "u_student", type: "info", message: "Welcome to GSFC SmartPark. Register a vehicle to start booking.", read: false, createdAt: now() },
    ],
    securityLogs: [],
  };
}

export function uid(prefix: string) { return id(prefix); }
export function bookingRef() { return ref(); }
export function qrToken() { return token(); }
export function nowIso() { return now(); }

export function locationAvailability(db: Db, locationId: string, pool?: SlotPool) {
  const slots = db.slots.filter((s) => s.locationId === locationId && (!pool || s.pool === pool));
  const available = slots.filter((s) => s.status === "available").length;
  return { total: slots.length, available, occupied: slots.filter((s) => s.status === "occupied").length, blocked: slots.filter((s) => s.status === "blocked").length };
}
