"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { ParkingLocation, ParkingSlot } from "@/lib/types";

type Loc = ParkingLocation & { reserved: { available: number; total: number }; quick: { available: number; total: number } };

export function CampusMapClient() {
  const [locations, setLocations] = useState<Loc[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [slots, setSlots] = useState<(ParkingSlot & { displayStatus: string })[]>([]);
  const [pool, setPool] = useState<"reserved" | "quick">("reserved");
  const [selectedSlotId, setSelectedSlotId] = useState("");

  useEffect(() => { fetch("/api/locations").then(r=>r.json()).then(d=>{ setLocations(d.locations||[]); if (d.locations?.[0]) setSelectedId(d.locations[0].id); }); }, []);
  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    fetch(`/api/locations/${selectedId}/slots`).then(r=>r.json()).then(d=>{ if (!cancelled) setSlots(d.slots||[]); });
    return () => { cancelled = true; };
  }, [selectedId]);

  const loc = locations.find((l)=>l.id===selectedId);
  const visibleSlots = slots.filter((s)=>s.pool===pool);
  const selectedSlot = slots.find((s)=>s.id===selectedSlotId);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.25fr) minmax(340px,0.75fr)", gap: 20 }}>
      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>Campus parking map</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Select a parking location to view individual slots.</div>
          </div>
          <span className="badge badge-neutral">5 locations</span>
        </div>
        <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10", background: "linear-gradient(180deg,#F8FAFC 0%,#EEF2F7 100%)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <rect x="0" y="0" width="100" height="100" fill="transparent" />
            <path d="M10 50 H90 M50 10 V90 M20 20 H40 V40 H20 Z M60 20 H82 V38 H60 Z M18 58 H38 V82 H18 Z M58 58 H84 V84 H58 Z" stroke="#D7DEE8" strokeWidth="0.8" fill="none" />
            <path d="M46 46 H54 V54 H46 Z" fill="#E8EEF8" stroke="#C9D7EE" strokeWidth="0.6" />
          </svg>
          <div style={{ position: "absolute", left: "47%", top: "47%", fontSize: 11, color: "#64748B", fontWeight: 700 }}>GSFC</div>
          {locations.map((l) => {
            const active = l.id === selectedId;
            const totalAvail = l.reserved.available + l.quick.available;
            const color = totalAvail === 0 ? "var(--danger)" : totalAvail < 10 ? "var(--warning)" : "var(--success)";
            return (
              <button key={l.id} onClick={() => { setSelectedId(l.id); setSelectedSlotId(""); }}
                style={{ position: "absolute", left: `${l.map.x}%`, top: `${l.map.y}%`, transform: "translate(-50%,-50%)", background: active ? "var(--primary)" : "var(--surface)", color: active ? "#fff" : "var(--text)", border: `2px solid ${active ? "var(--primary)" : color}`, borderRadius: 12, padding: "8px 10px", minWidth: 120, boxShadow: "var(--shadow-lg)", textAlign: "left", cursor: "pointer" }}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 2 }}>{l.name.replace(" Parking","")}</div>
                <div style={{ fontSize: 10, opacity: 0.9 }} className="mono">R {l.reserved.available} / Q {l.quick.available}</div>
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14, fontSize: 12, color: "var(--text-muted)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 99, background: "var(--success)" }} />Available</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 99, background: "var(--warning)" }} />Limited</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 99, background: "var(--danger)" }} />Full</span>
          <span style={{ marginLeft: "auto" }}>Tip: click a location marker, then select a slot.</span>
        </div>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start", marginBottom: 14 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{loc?.name || "Select a location"}</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{loc ? `${loc.totalCapacity} total slots • Reserved and Quick pools` : "Location details"}</div>
          </div>
          {loc && <span className={`badge ${(loc.reserved.available+loc.quick.available)===0?"badge-danger":(loc.reserved.available+loc.quick.available)<10?"badge-warning":"badge-success"}`}>{(loc.reserved.available+loc.quick.available)===0?"Full":(loc.reserved.available+loc.quick.available)<10?"Limited":"Available"}</span>}
        </div>
        {loc && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
            <div style={{ background: "var(--surface-subtle)", borderRadius: 10, padding: 12 }}>
              <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>Reserved available</div>
              <div className="mono" style={{ fontSize: 24, fontWeight: 800 }}>{loc.reserved.available}<span style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}>/{loc.reserved.total}</span></div>
            </div>
            <div style={{ background: "var(--surface-subtle)", borderRadius: 10, padding: 12 }}>
              <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>Quick available</div>
              <div className="mono" style={{ fontSize: 24, fontWeight: 800 }}>{loc.quick.available}<span style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}>/{loc.quick.total}</span></div>
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          {(["reserved","quick"] as const).map((p) => (
            <button key={p} onClick={()=>{ setPool(p); setSelectedSlotId(""); }} className="btn" style={{ padding: "8px 12px", background: pool===p?"var(--primary-container)":"var(--surface)", border: `1px solid ${pool===p?"#BFDBFE":"var(--border-strong)"}`, color: pool===p?"var(--primary)":"var(--text-subtle)" }}>
              {p === "reserved" ? "Reserved Parking" : "Quick Parking"}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(62px, 1fr))", gap: 8, maxHeight: 320, overflow: "auto", paddingRight: 4 }}>
          {visibleSlots.map((s) => {
            const st = s.displayStatus;
            const selected = s.id === selectedSlotId;
            const colors: Record<string,{bg:string;br:string;fg:string}> = { available:{bg:"#DCFCE7",br:"#86EFAC",fg:"#166534"}, occupied:{bg:"#FEE2E2",br:"#FCA5A5",fg:"#991B1B"}, blocked:{bg:"#F3F4F6",br:"#D1D5DB",fg:"#6B7280"}, reserved:{bg:"#FEF3C7",br:"#FCD34D",fg:"#92400E"} };
            const c = selected ? {bg:"#DBEAFE",br:"#2563EB",fg:"#1E40AF"} : (colors[st] || colors.blocked);
            return (
              <button key={s.id} onClick={() => st==="available" && setSelectedSlotId(s.id===selectedSlotId?"":s.id)} disabled={st!=="available"}
                style={{ padding: "9px 4px", borderRadius: 8, border: `1px solid ${c.br}`, background: c.bg, color: c.fg, fontSize: 11, fontWeight: 700, cursor: st==="available"?"pointer":"not-allowed" }}>
                <div className="mono">{s.slotNumber}</div>
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12, fontSize: 11, color: "var(--text-muted)" }}>
          <span><span style={{ display:"inline-block",width:10,height:10,background:"#DCFCE7",border:"1px solid #86EFAC",borderRadius:2,marginRight:4 }}/>Available</span>
          <span><span style={{ display:"inline-block",width:10,height:10,background:"#DBEAFE",border:"1px solid #2563EB",borderRadius:2,marginRight:4 }}/>Selected</span>
          <span><span style={{ display:"inline-block",width:10,height:10,background:"#FEE2E2",border:"1px solid #FCA5A5",borderRadius:2,marginRight:4 }}/>Occupied</span>
          <span><span style={{ display:"inline-block",width:10,height:10,background:"#FEF3C7",border:"1px solid #FCD34D",borderRadius:2,marginRight:4 }}/>Reserved</span>
          <span><span style={{ display:"inline-block",width:10,height:10,background:"#F3F4F6",border:"1px solid #D1D5DB",borderRadius:2,marginRight:4 }}/>Blocked</span>
        </div>

        <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--border)", display: "grid", gap: 10 }}>
          <div style={{ fontSize: 14 }}><span className="muted">Selected slot: </span><strong className="mono">{selectedSlot?.slotNumber || "None"}</strong></div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link className="btn btn-primary" href={selectedSlot && pool==="reserved" ? `/dashboard/reserve?location=${selectedId}&slot=${selectedSlot.id}` : `/dashboard/reserve?location=${selectedId}`} aria-disabled={!loc}>Reserve Parking</Link>
            <Link className="btn btn-secondary" href={`/dashboard/quick?location=${selectedId}`}>Quick Parking</Link>
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Reserved flow lets you pick date/time and confirm the exact slot. Quick Parking allocates the next available Quick slot.</div>
        </div>
      </div>
    </div>
  );
}
