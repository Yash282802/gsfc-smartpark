"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type VerifyResult = {
  valid: boolean;
  message: string;
  booking?: { id: string; ref: string; status: string; slotNumber?: string; locationName?: string; vehicleReg?: string; vehicleType?: string; ownerName?: string; category: string; date: string; startTime?: string; endTime?: string };
};

export function SecurityScanner() {
  const [token, setToken] = useState("");
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const router = useRouter();

  async function verify(e?: React.FormEvent) {
    e?.preventDefault();
    if (!token.trim()) return;
    setLoading(true); setResult(null);
    const res = await fetch("/api/security/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: token.trim() }) });
    const data = await res.json();
    setResult(data);
    setLoading(false);
  }

  async function act(action: "check_in" | "check_out" | "reject") {
    if (!result?.booking) return;
    setActionLoading(action);
    const res = await fetch("/api/security/action", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId: result.booking.id, action }) });
    const data = await res.json();
    setActionLoading("");
    if (!res.ok) { setResult({ ...result, message: data.error || "Action failed." }); return; }
    await verify();
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,0.9fr) minmax(0,1.1fr)", gap: 20 }}>
      <div className="card" style={{ padding: 20 }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>Verify QR pass</div>
        <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 14 }}>Paste scanned QR token or booking reference. Camera scanning can be added with a device-capable scanner; manual verification is fully supported.</div>
        <form onSubmit={verify} style={{ display: "grid", gap: 10 }}>
          <input value={token} onChange={(e)=>setToken(e.target.value)} placeholder="QR token or booking reference (e.g. SP-XXXXXX)" style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid var(--border-strong)" }} />
          <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? "Verifying..." : "Verify pass"}</button>
        </form>
        <div style={{ marginTop: 14, fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6 }}>
          Demo: create a booking, open its QR pass, copy the token from URL context by checking the pass page (token is embedded in QR). For quick demo use booking reference shown on pass.
        </div>
      </div>
      <div className="card" style={{ padding: 20 }}>
        <div style={{ fontWeight: 700, marginBottom: 14 }}>Verification result</div>
        {!result && <div className="muted">No pass verified yet.</div>}
        {result && (
          <div>
            <div className={`badge ${result.valid ? "badge-success" : "badge-danger"}`} style={{ marginBottom: 12 }}>{result.message}</div>
            {result.booking && (
              <>
                <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
                  {[
                    ["Reference", result.booking.ref],
                    ["Owner", result.booking.ownerName || "-"],
                    ["Vehicle", `${result.booking.vehicleReg || "-"} ${result.booking.vehicleType ? `(${result.booking.vehicleType})` : ""}`],
                    ["Location", result.booking.locationName || "-"],
                    ["Slot", result.booking.slotNumber || "-"],
                    ["Type", result.booking.category === "reserved" ? "Reserved Parking" : "Quick Parking"],
                    ["Schedule", result.booking.startTime ? `${result.booking.date} ${result.booking.startTime}-${result.booking.endTime}` : result.booking.date],
                    ["Status", result.booking.status],
                  ].map(([k,v]) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingBottom: 10, borderBottom: "1px solid var(--border)" }}>
                      <span className="muted">{k}</span><span style={{ fontWeight: 600 }} className={k==="Reference"||k==="Slot"||k==="Vehicle"?"mono":""}>{v}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                  <button className="btn btn-primary" disabled={actionLoading!=="" || result.booking.status!=="CONFIRMED"} onClick={() => act("check_in")}>{actionLoading==="check_in"?"...":"Check in"}</button>
                  <button className="btn btn-secondary" disabled={actionLoading!=="" || result.booking.status!=="CHECKED_IN"} onClick={() => act("check_out")}>{actionLoading==="check_out"?"...":"Check out"}</button>
                  <button className="btn btn-secondary" disabled={actionLoading!=="" || !["CONFIRMED","PENDING"].includes(result.booking.status)} onClick={() => act("reject")} style={{ color: "var(--danger)", borderColor: "#FECACA" }}>{actionLoading==="reject"?"...":"Reject"}</button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
