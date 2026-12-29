import { AppShell } from "@/components/AppShell";
import { BookingFlow } from "@/components/BookingFlow";
import { Suspense } from "react";

export default function ReservePage() {
  return (
    <AppShell title="Reserve Parking" subtitle="Book a specific slot in advance for a selected date and time window.">
      <Suspense><BookingFlow mode="reserved" /></Suspense>
    </AppShell>
  );
}
