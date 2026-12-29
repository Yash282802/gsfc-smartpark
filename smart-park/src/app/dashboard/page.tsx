import { AppShell } from "@/components/AppShell";
import { getSessionUser } from "@/lib/auth";
import { readDb, locationAvailability, getUserBookings, getUserVehicles } from "@/lib/store";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role === "security") redirect("/security");
  if (user.role === "admin") redirect("/admin");
  const db = await readDb();
  const locations = db.locations.map((l) => ({ ...l, reserved: locationAvailability(db, l.id, "reserved"), quick: locationAvailability(db, l.id, "quick") }));
  const totalReserved = locations.reduce((a, l) => a + l.reserved.available, 0);
  const totalQuick = locations.reduce((a, l) => a + l.quick.available, 0);
  const myBookings = getUserBookings(db, user.id);
  const active = myBookings.find((b) => b.status === "CONFIRMED" || b.status === "CHECKED_IN");
  const vehicles = getUserVehicles(db, user.id);
  const recent = myBookings.slice(0, 5);
  const notifications = db.notifications.filter((n) => n.userId === user.id).slice(0, 4);

  return (
    <AppShell title={`Welcome back, ${user.name.split(" ")[0]}`} subtitle="Manage campus parking, reservations, and your QR pass.">
      <div className="grid-4" style={{ marginBottom: 24 }}>
        {[
          ["Parking locations", String(locations.length), "Across GSFC campus"],
          ["Reserved slots available", String(totalReserved), "Advance-bookable slots"],
          ["Quick Parking available", String(totalQuick), "Immediate allocation"],
          ["Active session", active ? active.ref : "None", active ? `${active.status}` : "No active booking"],
        ].map(([label, value, note]) => (
          <div key={label} className="card" style={{ padding: 20 }}>
            <div style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600, marginBottom: 8 }}>{label}</div>
            <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 6 }} className={label.includes("session") ? "" : "mono"}>{value}</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{note}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 20, marginBottom: 24 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>Availability by location</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Reserved and Quick Parking pools</div>
            </div>
            <Link href="/dashboard/map" className="btn btn-secondary" style={{ padding: "8px 12px" }}>Open map</Link>
          </div>
          <div style={{ display: "grid", gap: 0 }}>
            {locations.map((l) => {
              const totalAvail = l.reserved.available + l.quick.available;
              const status = totalAvail === 0 ? ["Full", "badge-danger"] : totalAvail < 10 ? ["Limited", "badge-warning"] : ["Available", "badge-success"];
              return (
                <div key={l.id} style={{ display: "grid", gridTemplateColumns: "1.5fr 0.7fr 0.7fr 0.7fr 0.8fr", gap: 12, padding: "13px 0", borderTop: "1px solid var(--border)", alignItems: "center", fontSize: 14 }}>
                  <div style={{ fontWeight: 600 }}>{l.name}</div>
                  <div className="mono muted">R: {l.reserved.available}/{l.reserved.total}</div>
                  <div className="mono muted">Q: {l.quick.available}/{l.quick.total}</div>
                  <div className="mono muted">{totalAvail} free</div>
                  <div><span className={`badge ${status[1]}`}>{status[0]}</span></div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: "grid", gap: 20 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}>Quick actions</div>
            <div style={{ display: "grid", gap: 10 }}>
              <Link href="/dashboard/reserve" className="btn btn-primary">Reserve a slot</Link>
              <Link href="/dashboard/quick" className="btn btn-secondary">Get Quick Parking</Link>
              <Link href="/dashboard/vehicles" className="btn btn-secondary">Manage vehicles ({vehicles.length})</Link>
            </div>
          </div>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}>Notifications</div>
            {notifications.length === 0 ? <div className="muted" style={{ fontSize: 14 }}>No notifications yet.</div> :
              notifications.map((n) => (
                <div key={n.id} style={{ padding: "10px 0", borderTop: "1px solid var(--border)", fontSize: 13, color: "var(--text-subtle)" }}>{n.message}</div>
              ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>Recent bookings</div>
          <Link href="/dashboard/bookings" style={{ fontSize: 14, color: "var(--primary)", fontWeight: 600 }}>View all</Link>
        </div>
        {recent.length === 0 ? <div className="muted" style={{ fontSize: 14 }}>No bookings yet. Reserve a slot or use Quick Parking.</div> : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: "left", color: "var(--text-muted)", fontSize: 12 }}>
                  {["Reference", "Location", "Slot", "Type", "Status", "Pass"].map((h) => <th key={h} style={{ padding: "10px 8px", borderBottom: "1px solid var(--border)" }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {recent.map((b) => {
                  const loc = db.locations.find((l) => l.id === b.locationId);
                  const slot = db.slots.find((s) => s.id === b.slotId);
                  return (
                    <tr key={b.id}>
                      <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{b.ref}</td>
                      <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }}>{loc?.name}</td>
                      <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{slot?.slotNumber}</td>
                      <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", textTransform: "capitalize" }}>{b.category}</td>
                      <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }}><span className={`badge ${b.status === "CONFIRMED" ? "badge-primary" : b.status === "CHECKED_IN" ? "badge-warning" : b.status === "COMPLETED" ? "badge-success" : b.status === "CANCELLED" ? "badge-danger" : "badge-neutral"}`}>{b.status}</span></td>
                      <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }}><Link href={`/dashboard/pass/${b.id}`} style={{ color: "var(--primary)", fontWeight: 600 }}>View QR</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
