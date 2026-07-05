"use client";

import Link from "next/link";
import { Car, PlusCircle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/badge";
import { driveOffs, vehicles } from "@/lib/mock-data";
import { getIncidentAmount, getIncidentRego, getString, useLocalIncidents } from "@/lib/local-incidents";
import { currency, formatDate } from "@/lib/utils";

export default function WatchlistPage() {
  const localIncidents = useLocalIncidents();
  const localRows = localIncidents
    .filter((incident) => incident.add_to_watchlist || getIncidentRego(incident))
    .map((incident) => ({
      id: incident.id,
      rego: getIncidentRego(incident) || "Not recorded",
      vehicle: [getString(incident.fields.vehicle_make), getString(incident.fields.vehicle_model)]
        .filter(Boolean)
        .join(" ") || "Not recorded",
      colour: getString(incident.fields.vehicle_colour) || "Not recorded",
      lastIncident: getString(incident.fields.incident_date) || incident.saved_at.slice(0, 10),
      amount: getIncidentAmount(incident),
      watchlist: incident.add_to_watchlist
    }));

  return (
    <AppShell
      title="Vehicle watchlist"
      subtitle="Drive-off vehicle history, unpaid balances, and manager watchlist actions."
      action={
        <div className="flex flex-wrap gap-2">
          <Link
            href="/vehicles"
            className="focus-ring inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Car className="h-4 w-4" aria-hidden="true" />
            Vehicle list
          </Link>
          <Link
            href="/incidents/new"
            className="focus-ring inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Add incident
          </Link>
        </div>
      }
    >
      <section className="rounded-md border border-slate-200 bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Rego</th>
                <th className="px-4 py-3 font-semibold">Vehicle</th>
                <th className="px-4 py-3 font-semibold">Colour</th>
                <th className="px-4 py-3 font-semibold">Last incident</th>
                <th className="px-4 py-3 font-semibold">Amount unpaid</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {localRows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-semibold text-slate-950">{row.rego}</td>
                  <td className="px-4 py-3 text-slate-600">{row.vehicle}</td>
                  <td className="px-4 py-3 text-slate-600">{row.colour}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(row.lastIncident)}</td>
                  <td className="px-4 py-3 text-slate-950">{currency(row.amount)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={row.watchlist ? "danger" : "warning"}>
                      {row.watchlist ? "Watchlist" : "Local history"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/incidents/${row.id}`}
                        className="focus-ring rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        View history
                      </Link>
                      <Link
                        href={`/incidents/${row.id}/edit`}
                        className="focus-ring rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
              {vehicles.map((vehicle) => {
                const driveOff = driveOffs.find((item) => item.vehicle_id === vehicle.id);

                return (
                  <tr key={vehicle.id}>
                    <td className="px-4 py-3 font-semibold text-slate-950">{vehicle.rego}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {vehicle.make} {vehicle.model}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{vehicle.colour}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {driveOff ? formatDate(driveOff.created_at.slice(0, 10)) : "No drive-off"}
                    </td>
                    <td className="px-4 py-3 text-slate-950">
                      {driveOff ? currency(driveOff.amount_unpaid) : "$0.00"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={vehicle.watchlist_status ? "danger" : "success"}>
                        {vehicle.watchlist_status ? "Watchlist" : "Paid"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button className="focus-ring rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                          View history
                        </button>
                        <button className="focus-ring rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                          Mark paid
                        </button>
                        <button className="focus-ring rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50">
                          Remove
                        </button>
                      </div>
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
