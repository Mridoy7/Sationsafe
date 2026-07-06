import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { LocalIncidentDetail } from "@/components/local-incident-detail";

export default async function IncidentDetailsPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (id.startsWith("local-")) {
    return (
      <AppShell
        title="Incident details"
        subtitle="Review and edit a locally saved incident record."
      >
        <LocalIncidentDetail incidentId={id} />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Incident not found"
      subtitle="Only incidents created in this app are shown here."
    >
      <section className="rounded-md border border-dashed border-slate-300 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-950">No saved incident found</h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
          This record is not in your current StationSafe data. Add a new incident to create a fresh record.
        </p>
        <Link
          href="/incidents/new"
          className="focus-ring mt-5 inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Add incident
        </Link>
      </section>
    </AppShell>
  );
}
