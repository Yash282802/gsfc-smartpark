import { AppShell } from "@/components/AppShell";
import { CampusMapClient } from "@/components/CampusMapClient";

export default function MapPage() {
  return (
    <AppShell title="Campus Parking Map" subtitle="Select a parking location, inspect individual slots, then reserve or request Quick Parking.">
      <CampusMapClient />
    </AppShell>
  );
}
