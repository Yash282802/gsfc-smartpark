export type Role = "student" | "staff" | "security" | "admin";

export type VehicleType = "two-wheeler" | "four-wheeler";
export type VehicleStatus = "pending" | "approved" | "rejected";

export interface User {
  id: string;
  name: string;
  email: string;
  universityId?: string;
  role: Role;
  department?: string;
  semester?: string;
  contact?: string;
  guardianContact?: string;
  password: string; // demo only
}

export interface Vehicle {
  id: string;
  userId: string;
  registrationNumber: string;
  type: VehicleType;
  brandModel: string;
  color: string;
  status: VehicleStatus;
}

export type SlotPool = "reserved" | "quick";
export type SlotStatus = "available" | "occupied" | "blocked" | "reserved";

export interface ParkingLocation {
  id: string;
  name: string;
  code: string;
  totalCapacity: number;
  reservedCapacity: number;
  quickCapacity: number;
  map: { x: number; y: number }; // % position on campus map
}

export interface ParkingSlot {
  id: string;
  locationId: string;
  slotNumber: string; // R-01 / Q-01
  pool: SlotPool;
  status: SlotStatus;
}

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "EXPIRED"
  | "CHECKED_IN"
  | "COMPLETED";

export type BookingCategory = "reserved" | "quick";

export interface Booking {
  id: string;
  ref: string;
  userId: string;
  vehicleId: string;
  locationId: string;
  slotId: string;
  category: BookingCategory;
  date: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string;
  status: BookingStatus;
  qrToken: string;
  createdAt: string;
}

export interface ParkingSession {
  id: string;
  bookingId: string;
  entryTime?: string;
  exitTime?: string;
  checkedInBy?: string;
  checkedOutBy?: string;
  status: "active" | "completed";
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface SecurityLog {
  id: string;
  securityUserId: string;
  bookingId: string;
  action: "check_in" | "check_out" | "rejected";
  note?: string;
  timestamp: string;
}
