import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { Role } from "@/lib/types";
import { LogoutButton } from "./LogoutButton";

const navByRole: Record<Role, { href: string; label: string }[]> = {
  student: [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/dashboard/map", label: "Campus Map" },
    { href: "/dashboard/reserve", label: "Reserve Parking" },
    { href: "/dashboard/quick", label: "Quick Parking" },
    { href: "/dashboard/bookings", label: "My Bookings" },
    { href: "/dashboard/vehicles", label: "My Vehicles" },
    { href: "/dashboard/notifications", label: "Notifications" },
  ],
  staff: [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/dashboard/map", label: "Campus Map" },
    { href: "/dashboard/reserve", label: "Reserve Parking" },
    { href: "/dashboard/quick", label: "Quick Parking" },
    { href: "/dashboard/bookings", label: "My Bookings" },
    { href: "/dashboard/vehicles", label: "My Vehicles" },
    { href: "/dashboard/notifications", label: "Notifications" },
  ],
  security: [
    { href: "/security", label: "Security Dashboard" },
  ],
  admin: [
    { href: "/admin", label: "Admin Dashboard" },
    { href: "/dashboard/map", label: "Campus Map" },
  ],
};

export async function AppShell({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle?: string }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const nav = navByRole[user.role];
  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "248px 1fr", background: "var(--bg)" }}>
      <aside style={{ background: "var(--surface)", borderRight: "1px solid var(--border)", padding: 20, display: "flex", flexDirection: "column", gap: 8 }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18, padding: "4px 4px" }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: "var(--primary)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 800 }}>P</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>GSFC SmartPark</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Campus Mobility</div>
          </div>
        </Link>
        <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", padding: "8px 10px", letterSpacing: 0.4 }}>NAVIGATION</div>
        {nav.map((item) => (
          <Link key={item.href} href={item.href} style={{ padding: "10px 12px", borderRadius: 8, color: "var(--text-subtle)", fontSize: 14, fontWeight: 600 }}>
            {item.label}
          </Link>
        ))}
        <div style={{ marginTop: "auto", borderTop: "1px solid var(--border)", paddingTop: 14, display: "grid", gap: 10 }}>
          <div style={{ padding: "0 4px" }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{user.name}</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "capitalize" }}>{user.role}</div>
          </div>
          <LogoutButton />
        </div>
      </aside>
      <div style={{ minWidth: 0 }}>
        <header style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)", padding: "18px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: "-0.3px" }}>{title}</h1>
            {subtitle && <p style={{ margin: "4px 0 0", color: "var(--text-muted)", fontSize: 14 }}>{subtitle}</p>}
          </div>
          <div className="badge badge-primary" style={{ textTransform: "capitalize" }}>{user.role} portal</div>
        </header>
        <main className="page">{children}</main>
      </div>
    </div>
  );
}
