import { AppShell } from "@/components/app-shell";
import { IncidentForm } from "@/components/incident-form";

export default async function NewIncidentPage({
  searchParams
}: {
  searchParams: Promise<{ rego?: string }>;
}) {
  const { rego } = await searchParams;

  return (
    <AppShell
      title="Add incident"
      subtitle="Record loss events, vehicle history, police details, and private evidence images."
    >
      <IncidentForm initialRego={rego ?? ""} />
    </AppShell>
  );
}
