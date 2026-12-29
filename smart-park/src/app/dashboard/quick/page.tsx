import { AppShell } from "@/components/AppShell";
import { BookingFlow } from "@/components/BookingFlow";
import { Suspense } from "react";

export default function QuickPage() {
  return (
    <AppShell title="Quick Parking" subtitle="Get an immediately allocated unreserved slot when you arrive on campus.">
      <Suspense><BookingFlow mode="quick" /></Suspense>
    </AppShell>
  );
}
