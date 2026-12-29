"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function CancelBookingButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  return (
    <button className="btn btn-secondary" style={{ padding: "6px 10px", fontSize: 12 }} disabled={loading} onClick={async () => {
      if (!confirm("Cancel this booking?")) return;
      setLoading(true);
      await fetch(`/api/bookings/${id}/cancel`, { method: "POST" });
      router.refresh();
      setLoading(false);
    }}>{loading ? "..." : "Cancel"}</button>
  );
}
