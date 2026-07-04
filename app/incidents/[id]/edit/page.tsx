import { AppShell } from "@/components/app-shell";
import { LocalIncidentEditForm } from "@/components/local-incident-edit-form";

export default async function EditIncidentPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <AppShell
      title="Edit incident"
      subtitle="Update a saved incident record, police reference, vehicle details, and status."
    >
      <LocalIncidentEditForm incidentId={id} />
    </AppShell>
  );
}
