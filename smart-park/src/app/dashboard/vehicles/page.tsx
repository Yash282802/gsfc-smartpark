import { AppShell } from "@/components/AppShell";
import { getSessionUser } from "@/lib/auth";
import { getUserVehicles, readDb } from "@/lib/store";
import { redirect } from "next/navigation";
import { VehicleManager } from "@/components/VehicleManager";

export default async function VehiclesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const db = await readDb();
  const vehicles = getUserVehicles(db, user.id);
  return (
    <AppShell title="My Vehicles" subtitle="Register and manage vehicles used for campus parking bookings.">
      <VehicleManager initialVehicles={vehicles} />
    </AppShell>
  );
}
