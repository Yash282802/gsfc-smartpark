import { AppShell } from "@/components/AppShell";
import { getSessionUser } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function PassPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const db = await readDb();
  const b = db.bookings.find((x) => x.id === id);
  if (!b || (b.userId !== user.id && user.role !== "admin" && user.role !== "security")) redirect("/dashboard/bookings");
  const slot = db.slots.find((s) => s.id === b.slotId);
  const loc = db.locations.find((l) => l.id === b.locationId);
  const v = db.vehicles.find((x) => x.id === b.vehicleId);
  const owner = db.users.find((u) => u.id === b.userId);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(b.qrToken)}`;
  const valid = ["CONFIRMED", "CHECKED_IN"].includes(b.status);

  return (
    <AppShell title="QR Parking Pass" subtitle="Present this pass at the campus gate for security verification.">
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,420px) minmax(0,1fr)", gap: 20, alignItems: "start" }}>
        <div className="card" style={{ padding: 24, textAlign: "center" }}>
          <div className={`badge ${valid ? "badge-success" : "badge-danger"}`} style={{ marginBottom: 14 }}>{valid ? "Valid pass" : b.status}</div>
          <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: 16, padding: 16, display: "inline-block", marginBottom: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrUrl} alt="Parking QR pass" width={220} height={220} style={{ display: "block" }} />
          </div>
          <div className="mono" style={{ fontSize: 13, color: "var(--text-muted)", wordBreak: "break-all" }}>{b.ref}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 8 }}>QR contains a secure token validated by backend.</div>
        </div>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>Booking details</div>
          <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
            {[
              ["Booking reference", b.ref, true],
              ["Status", b.status, false],
              ["Holder", owner?.name || "-", false],
              ["Location", loc?.name || "-", false],
              ["Slot", slot?.slotNumber || "-", true],
              ["Category", b.category === "reserved" ? "Reserved Parking" : "Quick Parking", false],
              ["Date", b.date, true],
              ["Time", b.startTime ? `${b.startTime} - ${b.endTime}` : "Immediate / Quick Parking", b.startTime ? true : false],
              ["Vehicle", v ? `${v.registrationNumber} (${v.brandModel})` : "-", true],
            ].map(([k,v,m]) => (
              <div key={String(k)} style={{ display: "flex", justifyContent: "space-between", gap: 16, paddingBottom: 10, borderBottom: "1px solid var(--border)" }}>
                <span className="muted">{k}</span>
                <span style={{ fontWeight: 600, textAlign: "right" }} className={m ? "mono" : ""}>{String(v)}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <Link href="/dashboard/bookings" className="btn btn-secondary">Back to bookings</Link>
            <Link href="/dashboard/map" className="btn btn-secondary">Campus map</Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
