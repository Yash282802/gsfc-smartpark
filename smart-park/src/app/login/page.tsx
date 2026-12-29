"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const demos = [
  { label: "Student", email: "aarav@gsfcuniversity.ac.in", password: "demo123" },
  { label: "Staff", email: "mehta@gsfcuniversity.ac.in", password: "demo123" },
  { label: "Security", email: "security@gsfcuniversity.ac.in", password: "demo123" },
  { label: "Admin", email: "admin@gsfcuniversity.ac.in", password: "demo123" },
];

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const [email, setEmail] = useState(sp.get("role") === "student" ? demos[0].email : "");
  const [password, setPassword] = useState(sp.get("role") === "student" ? demos[0].password : "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error || "Login failed."); return; }
    router.push(data.redirect);
    router.refresh();
  }

  return (
    <div className="card" style={{ width: "100%", maxWidth: 460, padding: 28 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--primary)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 800 }}>P</div>
        <div>
          <div style={{ fontWeight: 700 }}>GSFC SmartPark</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Sign in to your account</div>
        </div>
      </div>
      <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
        <label style={{ display: "grid", gap: 6, fontSize: 14, fontWeight: 600 }}>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="you@gsfcuniversity.ac.in"
            style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid var(--border-strong)", background: "var(--surface)" }} />
        </label>
        <label style={{ display: "grid", gap: 6, fontSize: 14, fontWeight: 600 }}>
          Password
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required placeholder="Password"
            style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid var(--border-strong)", background: "var(--surface)" }} />
        </label>
        {error && <div style={{ color: "var(--danger)", fontSize: 14, background: "var(--danger-bg)", padding: "10px 12px", borderRadius: 8 }}>{error}</div>}
        <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: "100%", marginTop: 4 }}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <div style={{ marginTop: 20, borderTop: "1px solid var(--border)", paddingTop: 16 }}>
        <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 10, fontWeight: 600 }}>DEMO ACCOUNTS</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {demos.map((d) => (
            <button key={d.label} type="button" className="btn btn-secondary" style={{ fontSize: 13, padding: "8px 10px" }}
              onClick={() => { setEmail(d.email); setPassword(d.password); }}>
              {d.label}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 10, fontSize: 12, color: "var(--text-muted)" }}>Password for all demo accounts: <span className="mono">demo123</span></div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "var(--bg)" }}>
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
