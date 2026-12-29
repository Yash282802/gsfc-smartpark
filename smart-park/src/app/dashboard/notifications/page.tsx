import { AppShell } from "@/components/AppShell";
import { getSessionUser } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { redirect } from "next/navigation";
import { MarkNotificationsRead } from "@/components/MarkNotificationsRead";

export default async function NotificationsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const db = await readDb();
  const items = db.notifications.filter((n) => n.userId === user.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  return (
    <AppShell title="Notifications" subtitle="Booking confirmations, entry/exit updates, and system alerts.">
      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={{ fontWeight: 700 }}>All notifications</div>
          <MarkNotificationsRead />
        </div>
        {items.length === 0 ? <div className="muted">No notifications.</div> : items.map((n) => (
          <div key={n.id} style={{ padding: "12px 0", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", gap: 12 }}>
            <div>
              <div style={{ fontSize: 14, color: "var(--text)" }}>{n.message}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }} className="mono">{new Date(n.createdAt).toLocaleString()}</div>
            </div>
            {!n.read && <span className="badge badge-primary">New</span>}
          </div>
        ))}
      </div>
    </AppShell>
  );
}
