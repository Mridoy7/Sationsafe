"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FilePlus2, RefreshCw, Search } from "lucide-react";
import { Badge } from "@/components/badge";
import { driveOffs, vehicles } from "@/lib/mock-data";
import { regoCheckLinks, type RegoCheckState } from "@/lib/rego-check-links";
import { currency, formatDate } from "@/lib/utils";

type LocalIncident = {
  id: string;
  rego?: string;
  add_to_watchlist?: boolean;
  saved_at?: string;
  fields?: Record<string, unknown>;
};

type VehicleRow = {
  id: string;
  rego: string;
  vehicle: string;
  color: string;
  year: string;
  status: string;
  lastIssue: string;
  amount: string;
};

const inputClass = "focus-ring w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

function readLocalIncidents() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = localStorage.getItem("stationsafe_incidents");
    return raw ? (JSON.parse(raw) as LocalIncident[]) : [];
  } catch {
    return [];
  }
}

function getIncidentRego(incident: LocalIncident) {
  const fieldRego =
    typeof incident.fields?.rego === "string"
      ? incident.fields.rego
      : typeof incident.fields?.iou_vehicle_rego === "string"
        ? incident.fields.iou_vehicle_rego
        : "";

  return String(incident.rego || fieldRego).trim().toUpperCase();
}

export function VehicleList() {
  const [selectedState, setSelectedState] = useState<RegoCheckState>("NT");
  const [localIncidents, setLocalIncidents] = useState<LocalIncident[]>(() => readLocalIncidents());

  const rows = useMemo(() => {
    const baseRows = vehicles.map((vehicle) => {
      const driveOff = driveOffs.find((item) => item.vehicle_id === vehicle.id);

      return {
        id: vehicle.id,
        rego: vehicle.rego,
        vehicle: `${vehicle.make} ${vehicle.model}`,
        color: vehicle.colour,
        year: vehicle.build_year,
        status: vehicle.watchlist_status ? "Watchlist" : "Known",
        lastIssue: driveOff ? formatDate(driveOff.created_at.slice(0, 10)) : "No drive-off",
        amount: driveOff ? currency(driveOff.amount_unpaid) : "$0.00"
      };
    });

    const knownRegos = new Set(baseRows.map((row) => row.rego.toUpperCase()));
    const localRows = localIncidents
      .map((incident) => {
        const rego = getIncidentRego(incident);

        if (!rego || knownRegos.has(rego)) {
          return null;
        }

        knownRegos.add(rego);

        return {
          id: incident.id,
          rego,
          vehicle: "Not recorded",
          color: "Not recorded",
          year: "Not recorded",
          status: incident.add_to_watchlist ? "Watchlist" : "Local",
          lastIssue: incident.saved_at ? formatDate(incident.saved_at.slice(0, 10)) : "Local incident",
          amount: "$0.00"
        };
      })
      .filter((row): row is VehicleRow => Boolean(row));

    return [...baseRows, ...localRows];
  }, [localIncidents]);

  return (
    <section className="rounded-md border border-slate-200 bg-white shadow-soft">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-950">All vehicle regos</h2>
          <p className="mt-1 text-sm text-slate-600">
            Check any saved number plate and review whether it is already in StationSafe history.
          </p>
        </div>
        <div className="w-full md:w-64">
          <label>
            <span className="text-sm font-medium text-slate-700">State for rego check</span>
            <select
              value={selectedState}
              onChange={(event) => setSelectedState(event.target.value as RegoCheckState)}
              className={`${inputClass} mt-1`}
            >
              {regoCheckLinks.map((item) => (
                <option key={item.state} value={item.state}>
                  {item.state} - {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Rego</th>
              <th className="px-4 py-3 font-semibold">Vehicle</th>
              <th className="px-4 py-3 font-semibold">Color</th>
              <th className="px-4 py-3 font-semibold">Year</th>
              <th className="px-4 py-3 font-semibold">Last issue</th>
              <th className="px-4 py-3 font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3 font-semibold text-slate-950">{row.rego}</td>
                <td className="px-4 py-3 text-slate-600">{row.vehicle}</td>
                <td className="px-4 py-3 text-slate-600">{row.color}</td>
                <td className="px-4 py-3 text-slate-600">{row.year}</td>
                <td className="px-4 py-3 text-slate-600">{row.lastIssue}</td>
                <td className="px-4 py-3 text-slate-950">{row.amount}</td>
                <td className="px-4 py-3">
                  <Badge tone={row.status === "Watchlist" ? "danger" : "success"}>{row.status}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/rego-check?state=${selectedState}&rego=${encodeURIComponent(row.rego)}`}
                      className="focus-ring inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Search className="h-3.5 w-3.5" aria-hidden="true" />
                      Check rego
                    </Link>
                    <Link
                      href={`/incidents/new?rego=${encodeURIComponent(row.rego)}`}
                      className="focus-ring inline-flex items-center gap-1.5 rounded-md border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                    >
                      <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Add incident
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-200 px-4 py-3">
        <button
          type="button"
          onClick={() => setLocalIncidents(readLocalIncidents())}
          className="focus-ring inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Refresh local vehicle list
        </button>
      </div>
    </section>
  );
}
