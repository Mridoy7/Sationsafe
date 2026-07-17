"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, Car, ExternalLink, PlusCircle, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/badge";
import {
  getIncidentAmount,
  getIncidentRego,
  getIncidentTitle,
  getString,
  useLocalIncidents,
  type LocalIncident
} from "@/lib/local-incidents";
import { findRegoCheckLink, regoCheckLinks, type RegoCheckState } from "@/lib/rego-check-links";

const inputClass = "focus-ring w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

export function DashboardRegoCheck() {
  const [rego, setRego] = useState("");
  const [selectedState, setSelectedState] = useState<RegoCheckState>("NT");
  const localIncidents = useLocalIncidents();

  const normalizedRego = rego.trim().toUpperCase();
  const selectedRegoLink = findRegoCheckLink(selectedState);

  const checkResult = useMemo(() => {
    if (!normalizedRego) {
      return null;
    }

    const relatedLocalIncidents = localIncidents.filter((incident) => getIncidentRego(incident) === normalizedRego);
    const hasWatchlist = relatedLocalIncidents.some((incident) => incident.add_to_watchlist);
    const hasPoliceReport = relatedLocalIncidents.some((incident) => incident.police_required);

    return {
      relatedCount: relatedLocalIncidents.length,
      hasWatchlist,
      hasPoliceReport,
      relatedLocalIncidents
    };
  }, [localIncidents, normalizedRego]);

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
            onClick={() => window.dispatchEvent(new Event("stationsafe-incidents-updated"))}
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
            <div className="mt-3 grid gap-3">
              <div className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  Alert staff before authorising: this rego has appeared in StationSafe history
                  {checkResult.hasPoliceReport ? " and has been reported before" : ""}.
                </p>
              </div>
              <RegoHistoryList incidents={checkResult.relatedLocalIncidents} />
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

function RegoHistoryList({ incidents }: { incidents: LocalIncident[] }) {
  return (
    <div className="grid gap-2">
      <h3 className="text-sm font-semibold text-slate-950">Report history</h3>
      {incidents.map((incident) => {
        const date = getString(incident.fields.incident_date) || incident.saved_at.slice(0, 10);
        const time = getString(incident.fields.incident_time);
        const site = getString(incident.fields.store_location) || "Site not recorded";
        const status = getString(incident.fields.status) || (incident.mode === "draft" ? "Draft" : "Created");
        const amount = getIncidentAmount(incident);

        return (
          <Link
            key={incident.id}
            href={`/incidents/${incident.id}`}
            className="focus-ring rounded-md border border-red-200 bg-white p-3 text-left text-sm hover:border-red-300 hover:bg-red-50"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-semibold text-slate-950">{getIncidentTitle(incident)}</p>
                <p className="mt-1 text-xs text-slate-600">
                  {date}
                  {time ? ` at ${time}` : ""} · {site}
                </p>
              </div>
              <span className="text-xs font-semibold text-blue-700">View report history</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge tone={incident.police_required ? "info" : "neutral"}>
                {incident.police_required ? "Reported before" : status}
              </Badge>
              {incident.add_to_watchlist ? <Badge tone="danger">Watchlist</Badge> : null}
              {amount ? <Badge tone="warning">${amount.toFixed(2)}</Badge> : null}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
