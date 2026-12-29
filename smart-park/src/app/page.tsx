import Link from "next/link";

export default function Home() {
  return (
    <main style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 32px", background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--primary)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 800 }}>P</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>GSFC SmartPark</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>GSFC University, Vadodara</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Link href="/login" className="btn btn-secondary">Sign in</Link>
          <Link href="/login?role=student" className="btn btn-primary">Get started</Link>
        </div>
      </header>

      <section className="page" style={{ paddingTop: 72, paddingBottom: 48, display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 40, alignItems: "center" }}>
        <div>
          <div className="badge badge-primary" style={{ marginBottom: 16 }}>Smart Campus Mobility</div>
          <h1 style={{ fontSize: 48, lineHeight: 1.1, letterSpacing: "-1px", margin: "0 0 16px", fontWeight: 800, maxWidth: 700 }}>
            Find. Reserve. Park. Verify.
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.7, color: "var(--text-muted)", maxWidth: 620, margin: "0 0 28px" }}>
            Centralized parking for GSFC University. View live availability, pick an exact slot on the campus map, reserve in advance, or get a Quick Parking allocation on arrival.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/login" className="btn btn-primary">Reserve a slot</Link>
            <Link href="/login" className="btn btn-secondary">View campus map</Link>
          </div>
          <div style={{ display: "flex", gap: 28, marginTop: 32, color: "var(--text-muted)", fontSize: 14 }}>
            <div><strong style={{ color: "var(--text)", fontSize: 22 }} className="mono">5</strong><div>Parking locations</div></div>
            <div><strong style={{ color: "var(--text)", fontSize: 22 }} className="mono">225</strong><div>Total slots</div></div>
            <div><strong style={{ color: "var(--text)", fontSize: 22 }} className="mono">2</strong><div>Booking modes</div></div>
          </div>
        </div>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>Live campus availability</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13 }}>Reserved and Quick Parking pools</div>
            </div>
            <span className="badge badge-success">Live</span>
          </div>
          {[
            ["SOT Parking", 18, 9, "Available"],
            ["Anviksha Parking", 7, 4, "Limited"],
            ["Anganva Parking", 12, 6, "Available"],
            ["Girls Hostel Parking", 0, 2, "Full"],
            ["SOS Parking", 10, 5, "Available"],
          ].map(([name, r, q, status]) => (
            <div key={String(name)} style={{ display: "grid", gridTemplateColumns: "1.5fr 0.7fr 0.7fr 0.8fr", gap: 12, padding: "12px 0", borderTop: "1px solid var(--border)", alignItems: "center", fontSize: 14 }}>
              <div style={{ fontWeight: 600 }}>{name}</div>
              <div className="mono" style={{ color: "var(--text-muted)" }}>R: {r}</div>
              <div className="mono" style={{ color: "var(--text-muted)" }}>Q: {q}</div>
              <div><span className={`badge ${status === "Available" ? "badge-success" : status === "Limited" ? "badge-warning" : "badge-danger"}`}>{status}</span></div>
            </div>
          ))}
        </div>
      </section>

      <section className="page" style={{ paddingTop: 0, paddingBottom: 64 }}>
        <div className="grid-4">
          {[
            ["Interactive slot map", "Pick an exact slot like seat selection. No guessing at the gate."],
            ["Reserved Parking", "Book a specific slot for a date and time window before you arrive."],
            ["Quick Parking", "Get an instantly allocated unreserved slot when you arrive."],
            ["QR verification", "Security validates entry and exit with a backend-verified QR pass."],
          ].map(([t, d]) => (
            <div key={t} className="card" style={{ padding: 20 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--primary-container)", color: "var(--primary)", display: "grid", placeItems: "center", fontWeight: 700, marginBottom: 14 }}>✓</div>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>{t}</div>
              <div style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.6 }}>{d}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
