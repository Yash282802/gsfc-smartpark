import { AppShell } from "@/components/AppShell";
import { getSessionUser } from "@/lib/auth";
import { getUserBookings, readDb } from "@/lib/store";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CancelBookingButton } from "@/components/CancelBookingButton";

export default async function BookingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const db = await readDb();
  const bookings = getUserBookings(db, user.id).map((b) => {
    const slot = db.slots.find((s) => s.id === b.slotId);
    const loc = db.locations.find((l) => l.id === b.locationId);
    const v = db.vehicles.find((x) => x.id === b.vehicleId);
    return { ...b, slotNumber: slot?.slotNumber || "-", locationName: loc?.name || "-", vehicleReg: v?.registrationNumber || "-" };
  });
  return (
    <AppShell title="My Bookings" subtitle="View and manage your Reserved and Quick Parking bookings.">
      <div className="card" style={{ padding: 20 }}>
        {bookings.length === 0 ? <div className="muted">No bookings yet.</div> : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: "left", color: "var(--text-muted)", fontSize: 12 }}>
                  {["Reference","Location","Slot","Type","Date","Time","Vehicle","Status","Actions"].map(h=> <th key={h} style={{ padding: "10px 8px", borderBottom: "1px solid var(--border)" }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{b.ref}</td>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }}>{b.locationName}</td>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{b.slotNumber}</td>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", textTransform: "capitalize" }}>{b.category}</td>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{b.date}</td>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{b.startTime ? `${b.startTime}-${b.endTime}` : "—"}</td>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{b.vehicleReg}</td>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }}><span className={`badge ${b.status==="CONFIRMED"?"badge-primary":b.status==="CHECKED_IN"?"badge-warning":b.status==="COMPLETED"?"badge-success":b.status==="CANCELLED"?"badge-danger":"badge-neutral"}`}>{b.status}</span></td>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <Link href={`/dashboard/pass/${b.id}`} style={{ color: "var(--primary)", fontWeight: 600 }}>QR Pass</Link>
                        {(b.status === "CONFIRMED" || b.status === "PENDING") && <CancelBookingButton id={b.id} />}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
