"use client";
import { useRouter } from "next/navigation";
export function MarkNotificationsRead() {
  const router = useRouter();
  return <button className="btn btn-secondary" style={{ padding: "8px 12px" }} onClick={async ()=>{ await fetch("/api/notifications", { method: "POST" }); router.refresh(); }}>Mark all read</button>;
}
