"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, Car, ExternalLink, PlusCircle, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/badge";
import { driveOffs, incidents, vehicles } from "@/lib/mock-data";
import { findRegoCheckLink, regoCheckLinks, type RegoCheckState } from "@/lib/rego-check-links";

type LocalIncident = {
  id: string;
  incident_type?: string;
  rego?: string;
  add_to_watchlist?: boolean;
  police_required?: boolean;
  saved_at?: string;
  fields?: Record<string, unknown>;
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

export function DashboardRegoCheck() {
  const [rego, setRego] = useState("");
  const [selectedState, setSelectedState] = useState<RegoCheckState>("NT");
  const [localIncidents, setLocalIncidents] = useState<LocalIncident[]>(() => readLocalIncidents());

  const normalizedRego = rego.trim().toUpperCase();
  const selectedRegoLink = findRegoCheckLink(selectedState);

  const checkResult = useMemo(() => {
    if (!normalizedRego) {
      return null;
    }

    const vehicle = vehicles.find((item) => item.rego.toUpperCase() === normalizedRego);
    const relatedDriveOffs = vehicle
      ? driveOffs.filter((item) => item.vehicle_id === vehicle.id)
      : [];
    const relatedMockIncidents = relatedDriveOffs
      .map((driveOff) => incidents.find((incident) => incident.id === driveOff.incident_id))
      .filter(Boolean);
    const relatedLocalIncidents = localIncidents.filter((incident) => {
      const fieldRego =
        typeof incident.fields?.rego === "string"
          ? incident.fields.rego
          : typeof incident.fields?.iou_vehicle_rego === "string"
            ? incident.fields.iou_vehicle_rego
            : "";

      return [incident.rego, fieldRego]
        .filter(Boolean)
        .some((value) => String(value).toUpperCase() === normalizedRego);
    });
    const hasWatchlist =
      Boolean(vehicle?.watchlist_status) ||
      relatedLocalIncidents.some((incident) => incident.add_to_watchlist);
    const hasPoliceReport =
      relatedMockIncidents.some((incident) => incident?.police_required) ||
      relatedLocalIncidents.some((incident) => incident.police_required);

    return {
      vehicle,
      relatedCount: relatedMockIncidents.length + relatedLocalIncidents.length,
      hasWatchlist,
      hasPoliceReport,
      relatedLocalIncidents
    };
  }, [localIncidents, normalizedRego]);

  function refreshLocalHistory() {
    setLocalIncidents(readLocalIncidents());
  }

  return (
    <section className="rounded-md border border-blue-200 bg-white p-5 shadow-soft">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Car className="h-5 w-5 text-blue-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-950">Check rego before authorising</h2>
          </div>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Enter a rego, choose the vehicle state, then open the official rego site in a separate
            tab while StationSafe checks watchlist/history here.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_220px_auto_auto_auto]">
        <label>
          <span className="text-sm font-medium text-slate-700">Vehicle rego</span>
          <input
            value={rego}
            onChange={(event) => setRego(event.target.value.toUpperCase())}
            className={`${inputClass} mt-1`}
            placeholder="NT42HF"
          />
        </label>
        <label>
          <span className="text-sm font-medium text-slate-700">State</span>
          <select
            value={selectedState}
            onChange={(event) =>
              setSelectedState(event.target.value as (typeof regoCheckLinks)[number]["state"])
            }
            className={`${inputClass} mt-1`}
          >
            {regoCheckLinks.map((item) => (
              <option key={item.state} value={item.state}>
                {item.state} - {item.label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <a
            href={selectedRegoLink.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={refreshLocalHistory}
            className="focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Open rego check in new tab
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <div className="flex items-end">
          <button
            type="button"
            onClick={refreshLocalHistory}
            className="focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Check history only
          </button>
        </div>
        <div className="flex items-end">
          <Link
            href={`/incidents/new${normalizedRego ? `?rego=${encodeURIComponent(normalizedRego)}` : ""}`}
            className="focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Add incident
          </Link>
        </div>
      </div>

      {normalizedRego ? (
        <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center gap-2">
            {checkResult?.hasWatchlist ? <Badge tone="danger">Watchlist/history found</Badge> : null}
            {checkResult?.hasPoliceReport ? <Badge tone="info">Reported before</Badge> : null}
            {checkResult?.relatedCount ? (
              <Badge tone="warning">{checkResult.relatedCount} previous issue(s)</Badge>
            ) : (
              <Badge tone="success">No app history found</Badge>
            )}
          </div>

          {checkResult?.hasWatchlist || checkResult?.hasPoliceReport || checkResult?.relatedCount ? (
            <div className="mt-3 flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                Alert staff before authorising: this rego has appeared in StationSafe history
                {checkResult.hasPoliceReport ? " and has been reported before" : ""}.
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-600">
              No previous StationSafe issue is recorded for this rego. Staff should still use the
              official {selectedRegoLink.label} rego check before authorising.
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}
