import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/badge";
import { DashboardRegoCheck } from "@/components/dashboard-rego-check";
import { MetricCard } from "@/components/metric-card";
import { dashboardMetrics, incidents, stores } from "@/lib/mock-data";
import { currency, formatDate } from "@/lib/utils";

const statusTone = {
  Open: "warning",
  Pending: "warning",
  "Reported to Police": "info",
  Resolved: "success",
  Paid: "success",
  Locked: "danger"
} as const;

export default function DashboardPage() {
  return (
    <AppShell
      title="Dashboard"
      subtitle="Daily incident activity, loss exposure, watchlist risk, and police reporting."
      action={
        <Link
          href="/incidents/new"
          className="focus-ring inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Add incident
        </Link>
      }
    >
      <DashboardRegoCheck />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardMetrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </div>

      <section className="mt-6 rounded-md border border-slate-200 bg-white shadow-soft">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="text-base font-semibold text-slate-950">Latest incidents</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Incident</th>
                <th className="px-4 py-3 font-semibold">Store</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Loss</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Police</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {incidents.map((incident) => {
                const store = stores.find((item) => item.id === incident.store_id);

                return (
                  <tr key={incident.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/incidents/${incident.id}`}
                        className="font-medium text-slate-950 hover:text-blue-700"
                      >
                        {incident.title}
                      </Link>
                      <p className="text-xs text-slate-500">{incident.incident_type}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{store?.store_name}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDate(incident.incident_date)} {incident.incident_time}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-950">
                      {currency(incident.amount_lost)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={statusTone[incident.status]}>{incident.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={incident.police_required ? "info" : "neutral"}>
                        {incident.police_required ? "Required" : "Not required"}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
