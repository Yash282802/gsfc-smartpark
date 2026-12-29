"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Slot = { id: string; locationId: string; slotNumber: string; pool: "reserved"|"quick"; status: "available"|"occupied"|"blocked"|"reserved" };
export function AdminSlotManager({ locations, slots: initial }: { locations: {id:string;name:string}[]; slots: Slot[] }) {
  const [locationId, setLocationId] = useState(locations[0]?.id || "");
  const [slots, setSlots] = useState(initial);
  const [busy, setBusy] = useState("");
  const router = useRouter();
  const visible = slots.filter((s) => s.locationId === locationId);

  async function toggle(slot: Slot) {
    if (slot.status === "occupied" || slot.status === "reserved") return;
    const next = slot.status === "blocked" ? "available" : "blocked";
    setBusy(slot.id);
    const res = await fetch("/api/admin/slots", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ slotId: slot.id, status: next }) });
    setBusy("");
    if (res.ok) { setSlots((prev)=>prev.map((x)=>x.id===slot.id?{...x,status:next}:x)); router.refresh(); }
  }

  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", marginBottom: 14, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontWeight: 700 }}>Slot management</div>
          <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Block or unblock slots. Occupied slots cannot be blocked.</div>
        </div>
        <select value={locationId} onChange={(e)=>setLocationId(e.target.value)} style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid var(--border-strong)" }}>
          {locations.map((l)=><option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))", gap: 10 }}>
        {visible.map((s) => {
          const colors: Record<string,{bg:string;br:string;fg:string}> = { available:{bg:"#DCFCE7",br:"#86EFAC",fg:"#166534"}, occupied:{bg:"#FEE2E2",br:"#FCA5A5",fg:"#991B1B"}, blocked:{bg:"#F3F4F6",br:"#D1D5DB",fg:"#6B7280"}, reserved:{bg:"#FEF3C7",br:"#FCD34D",fg:"#92400E"} };
          const c = colors[s.status];
          return (
            <button key={s.id} onClick={()=>toggle(s)} disabled={busy===s.id || s.status==="occupied" || s.status==="reserved"} title={`${s.slotNumber} (${s.pool}) - ${s.status}`}
              style={{ padding: "10px 6px", borderRadius: 8, border: `1px solid ${c.br}`, background: c.bg, color: c.fg, fontSize: 12, fontWeight: 700, cursor: (s.status==="occupied"||s.status==="reserved")?"not-allowed":"pointer" }}>
              <div className="mono">{s.slotNumber}</div>
              <div style={{ fontSize: 9, marginTop: 4, textTransform: "uppercase" }}>{busy===s.id?"...":s.status}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
