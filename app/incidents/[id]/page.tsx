import Link from "next/link";
import { Download, FileDown } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/badge";
import { LocalIncidentDetail } from "@/components/local-incident-detail";
import { incidents, stores, vehicles } from "@/lib/mock-data";
import { currency, formatDate } from "@/lib/utils";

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

  const incident = incidents.find((item) => item.id === id) ?? incidents[0];
  const store = stores.find((item) => item.id === incident.store_id);
  const vehicle = incident.incident_type === "Drive-off" ? vehicles[0] : null;

  return (
    <AppShell
      title={incident.title}
      subtitle={`${incident.incident_type} recorded at ${store?.store_name ?? "Unknown store"}`}
      action={
        <Link
          href="/reports"
          className="focus-ring inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <FileDown className="h-4 w-4" aria-hidden="true" />
          Export PDF
        </Link>
      }
    >
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="info">{incident.incident_type}</Badge>
            <Badge tone={incident.locked ? "danger" : "warning"}>
              {incident.locked ? "Locked" : incident.status}
            </Badge>
            {incident.police_required ? <Badge tone="info">Police required</Badge> : null}
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-slate-500">Date and time</dt>
              <dd className="mt-1 text-slate-950">
                {formatDate(incident.incident_date)} at {incident.incident_time}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-500">Amount lost</dt>
              <dd className="mt-1 text-slate-950">{currency(incident.amount_lost)}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-500">CCTV timestamp</dt>
              <dd className="mt-1 text-slate-950">{incident.cctv_timestamp}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-500">Insurance</dt>
              <dd className="mt-1 text-slate-950">
                {incident.insurance_required ? "Required" : "Not required"}
              </dd>
            </div>
          </dl>
          <div className="mt-5">
            <h2 className="text-sm font-semibold text-slate-950">Description</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{incident.description}</p>
          </div>
        </section>

        <aside className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="text-base font-semibold text-slate-950">Evidence gallery</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {["Vehicle", "CCTV", "Police confirmation", "Other"].map((category) => (
              <div
                key={category}
                className="flex aspect-square flex-col justify-end rounded-md border border-slate-200 bg-slate-100 p-3"
              >
                <span className="text-xs font-medium text-slate-600">{category}</span>
              </div>
            ))}
          </div>
          <button className="focus-ring mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            <Download className="h-4 w-4" aria-hidden="true" />
            Download all as ZIP
          </button>
        </aside>
      </div>

      {vehicle ? (
        <section className="mt-6 rounded-md border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="text-base font-semibold text-slate-950">Vehicle details</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-4">
            <div>
              <dt className="text-sm font-medium text-slate-500">Rego</dt>
              <dd className="mt-1 text-slate-950">{vehicle.rego}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-500">Make/model</dt>
              <dd className="mt-1 text-slate-950">
                {vehicle.make} {vehicle.model}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-500">Colour</dt>
              <dd className="mt-1 text-slate-950">{vehicle.colour}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-500">Watchlist</dt>
              <dd className="mt-1">
                <Badge tone={vehicle.watchlist_status ? "danger" : "success"}>
                  {vehicle.watchlist_status ? "Active" : "Clear"}
                </Badge>
              </dd>
            </div>
          </dl>
        </section>
      ) : null}
    </AppShell>
  );
}
