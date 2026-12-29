"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { ParkingLocation, ParkingSlot, Vehicle } from "@/lib/types";

type Loc = ParkingLocation & { reserved: { available: number; total: number }; quick: { available: number; total: number } };

export function BookingFlow({ mode }: { mode: "reserved" | "quick" }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [locations, setLocations] = useState<Loc[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [locationId, setLocationId] = useState(sp.get("location") || "");
  const [vehicleId, setVehicleId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [slots, setSlots] = useState<(ParkingSlot & { displayStatus: string })[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState(sp.get("slot") || "");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ ref: string; slotNumber: string; locationName: string; id: string } | null>(null);

  useEffect(() => { fetch("/api/locations").then(r=>r.json()).then(d=>setLocations(d.locations||[])); }, []);
  useEffect(() => { fetch("/api/vehicles").then(r=>r.json()).then(d=>{ setVehicles(d.vehicles||[]); if ((d.vehicles||[])[0]) setVehicleId((v)=>v || d.vehicles[0].id); }); }, []);

  useEffect(() => {
    if (!locationId) return;
    const params = new URLSearchParams();
    if (mode === "reserved") { params.set("date", date); params.set("startTime", startTime); params.set("endTime", endTime); }
    let cancelled = false;
    fetch(`/api/locations/${locationId}/slots?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        const next = (d.slots || []).filter((s: ParkingSlot) => s.pool === mode);
        setSlots(next);
        setSelectedSlotId((prev) => next.some((s: ParkingSlot & { displayStatus?: string }) => s.id === prev && s.displayStatus === "available") ? prev : "");
        setLoadingSlots(false);
      })
      .catch(() => { if (!cancelled) setLoadingSlots(false); });
    return () => { cancelled = true; };
  }, [locationId, date, startTime, endTime, mode]);

  const selectedSlot = slots.find((s) => s.id === selectedSlotId);
  const selectedLoc = locations.find((l) => l.id === locationId);
  const selectedVehicle = vehicles.find((v) => v.id === vehicleId);
  const availableCount = slots.filter((s) => s.displayStatus === "available").length;

  async function confirm() {
    setError(""); setSubmitting(true);
    const payload: Record<string,string> = { locationId, vehicleId, category: mode, date };
    if (mode === "reserved") { payload.slotId = selectedSlotId; payload.startTime = startTime; payload.endTime = endTime; }
    const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) { setError(data.error || "Booking failed."); return; }
    const slotNumber = slots.find(s=>s.id===data.booking.slotId)?.slotNumber || (mode==="quick" ? "Allocated" : "");
    setResult({ ref: data.booking.ref, slotNumber, locationName: selectedLoc?.name || "", id: data.booking.id });
  }

  if (result) {
    return (
      <div className="card" style={{ padding: 28, maxWidth: 640 }}>
        <div className="badge badge-success" style={{ marginBottom: 14 }}>Booking confirmed</div>
        <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>Your slot is ready</h2>
        <p className="muted" style={{ marginTop: 0 }}>Show your QR pass at the campus gate for verification.</p>
        <div style={{ display: "grid", gap: 10, margin: "20px 0", fontSize: 14 }}>
          {[ ["Reference", result.ref], ["Location", result.locationName], ["Slot", result.slotNumber], ["Type", mode === "reserved" ? "Reserved Parking" : "Quick Parking"], ["Date", date] ].map(([k,v])=> (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--border)" }}>
              <span className="muted">{k}</span><span style={{ fontWeight: 600 }} className={k==="Reference"||k==="Slot"?"mono":""}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary" onClick={() => router.push(`/dashboard/pass/${result.id}`)}>View QR pass</button>
          <button className="btn btn-secondary" onClick={() => router.push("/dashboard/bookings")}>My bookings</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(320px,0.8fr)", gap: 20, alignItems: "start" }}>
      <div style={{ display: "grid", gap: 20 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontWeight: 700, marginBottom: 14 }}>1. Booking details</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 12 }}>
            <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 600 }}>
              Location
              <select value={locationId} onChange={(e)=>{ setLocationId(e.target.value); setLoadingSlots(true); setSelectedSlotId(""); }} style={inputStyle}>
                <option value="">Select location</option>
                {locations.map((l) => <option key={l.id} value={l.id}>{l.name} ({mode==="reserved"?l.reserved.available:l.quick.available} available)</option>)}
              </select>
            </label>
            <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 600 }}>
              Vehicle
              <select value={vehicleId} onChange={(e)=>setVehicleId(e.target.value)} style={inputStyle}>
                <option value="">Select vehicle</option>
                {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registrationNumber} ({v.type})</option>)}
              </select>
            </label>
            <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 600 }}>
              Date
              <input type="date" value={date} onChange={(e)=>{ setDate(e.target.value); setLoadingSlots(true); }} style={inputStyle} />
            </label>
            {mode === "reserved" && <>
              <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 600 }}>
                Start time
                <input type="time" value={startTime} onChange={(e)=>{ setStartTime(e.target.value); setLoadingSlots(true); }} style={inputStyle} />
              </label>
              <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 600 }}>
                End time
                <input type="time" value={endTime} onChange={(e)=>{ setEndTime(e.target.value); setLoadingSlots(true); }} style={inputStyle} />
              </label>
            </>}
          </div>
          {vehicles.length === 0 && <div style={{ marginTop: 12, fontSize: 13, color: "var(--warning)", background: "var(--warning-bg)", padding: 10, borderRadius: 8 }}>No vehicle found. <a href="/dashboard/vehicles" style={{ fontWeight: 700, textDecoration: "underline" }}>Add a vehicle</a> first.</div>}
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <div style={{ fontWeight: 700 }}>2. {mode === "reserved" ? "Select a slot" : "Quick Parking availability"}</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{mode === "reserved" ? "Choose an available slot from the map grid." : "A slot will be allocated automatically on confirmation."}</div>
            </div>
            {locationId && <span className="badge badge-neutral mono">{availableCount} available</span>}
          </div>
          {!locationId && <div className="muted" style={{ fontSize: 14 }}>Select a location to view slots.</div>}
          {locationId && loadingSlots && <div className="muted" style={{ fontSize: 14 }}>Loading slots...</div>}
          {locationId && !loadingSlots && (
            <>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14, fontSize: 12 }}>
                <Legend color="#DCFCE7" border="#16A34A" label="Available" />
                <Legend color="#DBEAFE" border="#2563EB" label="Selected" />
                <Legend color="#FEE2E2" border="#DC2626" label="Occupied" />
                <Legend color="#F3F4F6" border="#9CA3AF" label="Blocked" />
                {mode==="reserved" && <Legend color="#FEF3C7" border="#F59E0B" label="Reserved (time window)" />}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(72px, 1fr))", gap: 10 }}>
                {slots.map((s) => {
                  const st = s.displayStatus;
                  const selected = s.id === selectedSlotId;
                  const disabled = st !== "available" || mode === "quick";
                  const colors: Record<string, {bg:string;br:string;fg:string}> = {
                    available: { bg: "#DCFCE7", br: "#86EFAC", fg: "#166534" },
                    selected: { bg: "#DBEAFE", br: "#2563EB", fg: "#1E40AF" },
                    occupied: { bg: "#FEE2E2", br: "#FCA5A5", fg: "#991B1B" },
                    blocked: { bg: "#F3F4F6", br: "#D1D5DB", fg: "#6B7280" },
                    reserved: { bg: "#FEF3C7", br: "#FCD34D", fg: "#92400E" },
                  };
                  const c = selected ? colors.selected : (colors[st] || colors.blocked);
                  return (
                    <button key={s.id} disabled={disabled} onClick={() => mode==="reserved" && st==="available" && setSelectedSlotId(s.id === selectedSlotId ? "" : s.id)}
                      title={`${s.slotNumber} - ${st}`}
                      style={{ padding: "10px 6px", borderRadius: 8, border: `1px solid ${c.br}`, background: c.bg, color: c.fg, fontSize: 12, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled && !selected ? 0.95 : 1 }}>
                      <div className="mono">{s.slotNumber}</div>
                      <div style={{ fontSize: 9, fontWeight: 600, marginTop: 4, textTransform: "uppercase" }}>{selected ? "Selected" : st}</div>
                    </button>
                  );
                })}
              </div>
              {mode === "quick" && <div style={{ marginTop: 14, fontSize: 13, color: "var(--text-muted)", background: "var(--surface-subtle)", padding: 12, borderRadius: 8 }}>Quick Parking assigns the next available unreserved slot automatically when you confirm.</div>}
            </>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: 20, position: "sticky", top: 20 }}>
        <div style={{ fontWeight: 700, marginBottom: 14 }}>3. Confirm booking</div>
        <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
          <Row label="Mode" value={mode === "reserved" ? "Reserved Parking" : "Quick Parking"} />
          <Row label="Location" value={selectedLoc?.name || "—"} />
          <Row label="Slot" value={mode === "quick" ? "Auto-allocated" : (selectedSlot?.slotNumber || "Select a slot")} mono />
          <Row label="Date" value={date} mono />
          {mode === "reserved" && <Row label="Time" value={`${startTime} - ${endTime}`} mono />}
          <Row label="Vehicle" value={selectedVehicle?.registrationNumber || "—"} mono />
        </div>
        {error && <div style={{ marginTop: 14, color: "var(--danger)", fontSize: 13, background: "var(--danger-bg)", padding: 10, borderRadius: 8 }}>{error}</div>}
        <button className="btn btn-primary" style={{ width: "100%", marginTop: 16 }} disabled={submitting || !locationId || !vehicleId || (mode==="reserved" && !selectedSlotId)} onClick={confirm}>
          {submitting ? "Confirming..." : mode === "reserved" ? "Confirm reservation" : "Allocate Quick Parking slot"}
        </button>
        <div style={{ marginTop: 10, fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6 }}>Availability is rechecked at confirmation. Slots are allocated atomically.</div>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = { padding: "10px 12px", borderRadius: 8, border: "1px solid var(--border-strong)", background: "var(--surface)", fontSize: 14 };
function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return <div style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingBottom: 10, borderBottom: "1px solid var(--border)" }}><span className="muted">{label}</span><span style={{ fontWeight: 600 }} className={mono?"mono":""}>{value}</span></div>;
}
function Legend({ color, border, label }: { color: string; border: string; label: string }) {
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 12, height: 12, borderRadius: 3, background: color, border: `1px solid ${border}` }} />{label}</span>;
}
