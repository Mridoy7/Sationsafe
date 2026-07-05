"use client";

import Link from "next/link";
import { Badge } from "@/components/badge";
import { MetricCard } from "@/components/metric-card";
import { incidents, stores } from "@/lib/mock-data";
import {
  getIncidentAmount,
  getIncidentRego,
  getIncidentTitle,
  getString,
  useLocalIncidents
} from "@/lib/local-incidents";
import type { DashboardMetric, IncidentStatus, IncidentType } from "@/lib/types";
import { currency, formatDate } from "@/lib/utils";

const statusTone: Record<IncidentStatus | "Created" | "Draft", "warning" | "info" | "success" | "danger"> = {
  Open: "warning",
  Pending: "warning",
  "Reported to Police": "info",
  Resolved: "success",
  Paid: "success",
  Locked: "danger",
  Created: "success",
  Draft: "warning"
};

type DashboardRow = {
  id: string;
  title: string;
  incidentType: IncidentType;
  store: string;
  date: string;
  time: string;
  amount: number;
  status: IncidentStatus | "Created" | "Draft";
  policeRequired: boolean;
  href: string;
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function DashboardActivity() {
  const localIncidents = useLocalIncidents();

  const mockRows: DashboardRow[] = incidents.map((incident) => {
    const store = stores.find((item) => item.id === incident.store_id);

    return {
      id: incident.id,
      title: incident.title,
      incidentType: incident.incident_type,
      store: store?.store_name ?? "Unknown store",
      date: incident.incident_date,
      time: incident.incident_time,
      amount: incident.amount_lost,
      status: incident.status,
      policeRequired: incident.police_required,
      href: `/incidents/${incident.id}`
    };
  });

  const localRows: DashboardRow[] = localIncidents.map((incident) => ({
    id: incident.id,
    title: getIncidentTitle(incident),
    incidentType: incident.incident_type,
    store: getString(incident.fields.store_location) || "Not recorded",
    date: getString(incident.fields.incident_date) || incident.saved_at.slice(0, 10),
    time: getString(incident.fields.incident_time),
    amount: getIncidentAmount(incident),
    status: getString(incident.fields.status) === "Open" ? "Open" : incident.mode === "draft" ? "Draft" : "Created",
    policeRequired: incident.police_required,
    href: `/incidents/${incident.id}`
  }));

  const rows = [...localRows, ...mockRows].sort((first, second) =>
    `${second.date} ${second.time}`.localeCompare(`${first.date} ${first.time}`)
  );
  const today = todayIso();
  const todayRows = rows.filter((row) => row.date === today);

  const metrics: DashboardMetric[] = [
    { label: "Today incidents", value: String(todayRows.length), helper: "Local and saved records", tone: "neutral" },
    { label: "Today loss", value: currency(todayRows.reduce((sum, row) => sum + row.amount, 0)), helper: "Fuel, stock, IOU", tone: "danger" },
    { label: "Shoplifting loss", value: currency(todayRows.filter((row) => row.incidentType === "Shoplifting").reduce((sum, row) => sum + row.amount, 0)), helper: "Today shoplifting", tone: "warning" },
    { label: "Drive-off loss", value: currency(todayRows.filter((row) => row.incidentType === "Drive-off").reduce((sum, row) => sum + row.amount, 0)), helper: "Today drive-off", tone: "danger" },
    { label: "IOU unpaid", value: currency(rows.filter((row) => row.incidentType === "IOU" && row.status !== "Paid").reduce((sum, row) => sum + row.amount, 0)), helper: "Open IOU records", tone: "warning" },
    { label: "Unresolved", value: String(rows.filter((row) => ["Open", "Pending", "Reported to Police", "Created", "Draft"].includes(row.status)).length), helper: "Needs manager review", tone: "info" },
    { label: "Watchlist", value: String(localIncidents.filter((incident) => incident.add_to_watchlist || getIncidentRego(incident)).length), helper: "Local vehicle history", tone: "danger" },
    { label: "Police pending", value: String(rows.filter((row) => row.policeRequired && row.status !== "Resolved").length), helper: "Awaiting reference", tone: "info" }
  ];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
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
              {rows.slice(0, 8).map((incident) => (
                <tr key={incident.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link href={incident.href} className="font-medium text-slate-950 hover:text-blue-700">
                      {incident.title}
                    </Link>
                    <p className="text-xs text-slate-500">{incident.incidentType}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{incident.store}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDate(incident.date)} {incident.time}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-950">{currency(incident.amount)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={statusTone[incident.status]}>{incident.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={incident.policeRequired ? "info" : "neutral"}>
                      {incident.policeRequired ? "Required" : "Not required"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
