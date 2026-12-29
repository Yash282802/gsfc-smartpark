import { AppShell } from "@/components/AppShell";
import { getSessionUser } from "@/lib/auth";
import { readDb, locationAvailability } from "@/lib/store";
import { redirect } from "next/navigation";
import { AdminSlotManager } from "@/components/AdminSlotManager";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/dashboard");
  const db = await readDb();
  const locations = db.locations.map((l) => ({ ...l, reserved: locationAvailability(db, l.id, "reserved"), quick: locationAvailability(db, l.id, "quick") }));
  const stats = [
    ["Total slots", db.slots.length],
    ["Available", db.slots.filter(s=>s.status==="available").length],
    ["Occupied/Reserved now", db.slots.filter(s=>s.status==="occupied"||s.status==="reserved").length],
    ["Blocked", db.slots.filter(s=>s.status==="blocked").length],
    ["Bookings", db.bookings.length],
    ["Active sessions", db.sessions.filter(s=>s.status==="active").length],
  ];
  const recentBookings = [...db.bookings].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0, 8).map((b) => {
    const loc = db.locations.find((l)=>l.id===b.locationId);
    const slot = db.slots.find((s)=>s.id===b.slotId);
    const u = db.users.find((x)=>x.id===b.userId);
    return { ...b, locationName: loc?.name || "-", slotNumber: slot?.slotNumber || "-", userName: u?.name || "-" };
  });
  return (
    <AppShell title="Admin Dashboard" subtitle="Manage parking slots, monitor occupancy, and review booking activity.">
      <div className="grid-4" style={{ marginBottom: 24 }}>
        {stats.map(([k,v]) => (
          <div key={k} className="card" style={{ padding: 20 }}>
            <div style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600, marginBottom: 8 }}>{k}</div>
            <div className="mono" style={{ fontSize: 30, fontWeight: 800 }}>{v}</div>
          </div>
        ))}
      </div>

      <div className="grid-split" style={{ marginBottom: 24 }}>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 14 }}>Location overview</div>
          <div className="table-wrap">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead><tr style={{ textAlign: "left", color: "var(--text-muted)", fontSize: 12 }}>
              {["Location","Total","Reserved","Quick","Blocked"].map(h=><th key={h} style={{ padding: "10px 8px", borderBottom: "1px solid var(--border)" }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {locations.map((l) => {
                const blocked = db.slots.filter(s=>s.locationId===l.id && s.status==="blocked").length;
                return <tr key={l.id}>
                  <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", fontWeight: 600 }}>{l.name}</td>
                  <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{l.totalCapacity}</td>
                  <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{l.reserved.available}/{l.reserved.total}</td>
                  <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{l.quick.available}/{l.quick.total}</td>
                  <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{blocked}</td>
                </tr>;
              })}
            </tbody>
          </table>
          </div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 14 }}>Recent bookings</div>
          {recentBookings.length === 0 ? <div className="muted">No bookings yet.</div> : (
            <div className="table-wrap">
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr style={{ textAlign: "left", color: "var(--text-muted)", fontSize: 12 }}>
                {["Ref","User","Slot","Status"].map(h=><th key={h} style={{ padding: "8px", borderBottom: "1px solid var(--border)" }}>{h}</th>)}
              </tr></thead>
              <tbody>{recentBookings.map((b)=>(
                <tr key={b.id}>
                  <td style={{ padding: "10px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{b.ref}</td>
                  <td style={{ padding: "10px 8px", borderBottom: "1px solid var(--border)" }}>{b.userName}</td>
                  <td style={{ padding: "10px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{b.slotNumber}</td>
                  <td style={{ padding: "10px 8px", borderBottom: "1px solid var(--border)" }}><span className={`badge ${b.status==="CONFIRMED"?"badge-primary":b.status==="COMPLETED"?"badge-success":b.status==="CANCELLED"?"badge-danger":"badge-warning"}`}>{b.status}</span></td>
                </tr>
              ))}</tbody>
            </table>
            </div>
          )}
        </div>
      </div>

      <AdminSlotManager locations={db.locations.map(l=>({id:l.id,name:l.name}))} slots={db.slots.map(s=>({id:s.id,locationId:s.locationId,slotNumber:s.slotNumber,pool:s.pool,status:s.status}))} />
    </AppShell>
  );
}
