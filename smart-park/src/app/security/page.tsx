import { AppShell } from "@/components/AppShell";
import { getSessionUser } from "@/lib/auth";
import { readDb, locationAvailability } from "@/lib/store";
import { redirect } from "next/navigation";
import { SecurityScanner } from "@/components/SecurityScanner";

export default async function SecurityPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "security" && user.role !== "admin") redirect("/dashboard");
  const db = await readDb();
  const locations = db.locations.map((l) => ({ ...l, reserved: locationAvailability(db, l.id, "reserved"), quick: locationAvailability(db, l.id, "quick") }));
  const active = db.sessions.filter((s) => s.status === "active");
  const recent = [...db.securityLogs].sort((a,b)=>b.timestamp.localeCompare(a.timestamp)).slice(0, 8).map((log) => {
    const b = db.bookings.find((x)=>x.id===log.bookingId);
    const slot = db.slots.find((s)=>s.id===b?.slotId);
    const loc = db.locations.find((l)=>l.id===b?.locationId);
    return { ...log, ref: b?.ref || "-", slot: slot?.slotNumber || "-", location: loc?.name || "-" };
  });
  return (
    <AppShell title="Security Dashboard" subtitle="Verify QR passes, record entry/exit, and monitor live campus parking occupancy.">
      <div className="grid-4" style={{ marginBottom: 24 }}>
        {[
          ["Active sessions", String(active.length), "Vehicles currently checked in"],
          ["Occupied slots", String(db.slots.filter(s=>s.status==="occupied").length), "Across all locations"],
          ["Available slots", String(db.slots.filter(s=>s.status==="available").length), "Ready for allocation"],
          ["Today's logs", String(db.securityLogs.length), "Entry/exit actions recorded"],
        ].map(([k,v,n]) => (
          <div key={k} className="card" style={{ padding: 20 }}>
            <div style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600, marginBottom: 8 }}>{k}</div>
            <div style={{ fontSize: 30, fontWeight: 800 }} className="mono">{v}</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 6 }}>{n}</div>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: 24 }}>
        <SecurityScanner />
      </div>

      <div className="grid-split">
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 14 }}>Location occupancy</div>
          <div className="table-wrap">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead><tr style={{ textAlign: "left", color: "var(--text-muted)", fontSize: 12 }}>
              {["Location","Reserved avail.","Quick avail.","Status"].map(h=><th key={h} style={{ padding: "10px 8px", borderBottom: "1px solid var(--border)" }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {locations.map((l) => {
                const total = l.reserved.available + l.quick.available;
                return (
                  <tr key={l.id}>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", fontWeight: 600 }}>{l.name}</td>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{l.reserved.available}/{l.reserved.total}</td>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{l.quick.available}/{l.quick.total}</td>
                    <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }}><span className={`badge ${total===0?"badge-danger":total<10?"badge-warning":"badge-success"}`}>{total===0?"Full":total<10?"Limited":"Available"}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontWeight: 700, marginBottom: 14 }}>Recent entry/exit logs</div>
          {recent.length === 0 ? <div className="muted">No logs yet.</div> : recent.map((log) => (
            <div key={log.id} style={{ padding: "10px 0", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", gap: 12, fontSize: 13 }}>
              <div>
                <div style={{ fontWeight: 600 }}>{log.action.replace("_"," ").toUpperCase()} <span className="mono" style={{ color: "var(--text-muted)" }}>{log.ref}</span></div>
                <div className="muted">{log.location} • Slot {log.slot}</div>
              </div>
              <div className="mono muted" style={{ fontSize: 12 }}>{new Date(log.timestamp).toLocaleTimeString()}</div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
