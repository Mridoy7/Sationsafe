import { AppShell } from "@/components/app-shell";
import { LocalIncidentRegister } from "@/components/local-incident-register";

export default function IncidentsPage() {
  return (
    <AppShell title="Incidents" subtitle="Search, review, edit, and export incident records.">
      <LocalIncidentRegister />
    </AppShell>
  );
}
