"use client";
import { useState } from "react";
import type { Vehicle } from "@/lib/types";
import { useRouter } from "next/navigation";

const inputStyle: React.CSSProperties = { padding: "10px 12px", borderRadius: 8, border: "1px solid var(--border-strong)", background: "var(--surface)", fontSize: 14 };

export function VehicleManager({ initialVehicles }: { initialVehicles: Vehicle[] }) {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [form, setForm] = useState({ registrationNumber: "", type: "two-wheeler", brandModel: "", color: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    const res = await fetch("/api/vehicles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json(); setLoading(false);
    if (!res.ok) { setError(data.error || "Failed"); return; }
    setVehicles((v) => [...v, data.vehicle]);
    setForm({ registrationNumber: "", type: "two-wheeler", brandModel: "", color: "" });
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(320px,0.8fr)", gap: 20 }}>
      <div className="card" style={{ padding: 20 }}>
        <div style={{ fontWeight: 700, marginBottom: 14 }}>Registered vehicles</div>
        {vehicles.length === 0 ? <div className="muted">No vehicles registered yet.</div> : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead><tr style={{ textAlign: "left", color: "var(--text-muted)", fontSize: 12 }}>
              {["Registration","Type","Model","Color","Status"].map(h=><th key={h} style={{ padding: "10px 8px", borderBottom: "1px solid var(--border)" }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id}>
                  <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }} className="mono">{v.registrationNumber}</td>
                  <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", textTransform: "capitalize" }}>{v.type.replace("-", " ")}</td>
                  <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }}>{v.brandModel}</td>
                  <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }}>{v.color}</td>
                  <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }}><span className={`badge ${v.status==="approved"?"badge-success":v.status==="pending"?"badge-warning":"badge-danger"}`}>{v.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="card" style={{ padding: 20 }}>
        <div style={{ fontWeight: 700, marginBottom: 14 }}>Add vehicle</div>
        <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
          <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 600 }}>Registration number<input value={form.registrationNumber} onChange={e=>setForm({...form, registrationNumber:e.target.value})} required placeholder="GJ-06-AB-1234" style={inputStyle} /></label>
          <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 600 }}>Vehicle type<select value={form.type} onChange={e=>setForm({...form, type:e.target.value})} style={inputStyle}><option value="two-wheeler">Two-wheeler</option><option value="four-wheeler">Four-wheeler</option></select></label>
          <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 600 }}>Brand / model<input value={form.brandModel} onChange={e=>setForm({...form, brandModel:e.target.value})} required placeholder="Honda Activa" style={inputStyle} /></label>
          <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 600 }}>Color<input value={form.color} onChange={e=>setForm({...form, color:e.target.value})} required placeholder="White" style={inputStyle} /></label>
          {error && <div style={{ color: "var(--danger)", fontSize: 13, background: "var(--danger-bg)", padding: 10, borderRadius: 8 }}>{error}</div>}
          <button className="btn btn-primary" disabled={loading} type="submit">{loading ? "Adding..." : "Add vehicle"}</button>
        </form>
      </div>
    </div>
  );
}
