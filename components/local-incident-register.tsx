"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Edit3, Eye, PlusCircle, RefreshCw, Search } from "lucide-react";
import { Badge } from "@/components/badge";
import type { IncidentType } from "@/lib/types";

type LocalEvidence = {
  file_name: string;
  file_type: string;
  file_size: number;
  image_category: string;
  caption: string;
};

type LocalIncident = {
  id: string;
  mode: "draft" | "created";
  incident_type: IncidentType;
  rego: string;
  add_to_watchlist: boolean;
  police_required: boolean;
  saved_at: string;
  fields: Record<string, FormDataEntryValue | string | boolean>;
  evidence: LocalEvidence[];
};

const storageKey = "stationsafe_incidents";
const inputClass = "focus-ring rounded-md border border-slate-300 px-3 py-2 text-sm";

function parseIncidents(raw: string) {
  try {
    return JSON.parse(raw) as LocalIncident[];
  } catch {
    return [];
  }
}

function getIncidentsSnapshot() {
  if (typeof window === "undefined") {
    return "[]";
  }

  return localStorage.getItem(storageKey) ?? "[]";
}

function getServerIncidentsSnapshot() {
  return "[]";
}

function subscribeIncidents(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", onStoreChange);
  window.addEventListener("stationsafe-incidents-updated", onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("stationsafe-incidents-updated", onStoreChange);
  };
}

function formatSavedDate(value: string) {
  return new Intl.DateTimeFormat("en-AU", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function getString(value: unknown) {
  return typeof value === "string" ? value : "";
}

export function LocalIncidentRegister() {
  const incidentSnapshot = useSyncExternalStore(
    subscribeIncidents,
    getIncidentsSnapshot,
    getServerIncidentsSnapshot
  );
  const incidents = useMemo(() => parseIncidents(incidentSnapshot), [incidentSnapshot]);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  function refreshIncidents() {
    window.dispatchEvent(new Event("stationsafe-incidents-updated"));
  }

  const filteredIncidents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return incidents.filter((incident) => {
      const title = getString(incident.fields.title);
      const staff = getString(incident.fields.staff_name);
      const status = getString(incident.fields.status);
      const policeStatus = getString(incident.fields.police_report_status);
      const haystack = [
        incident.id,
        incident.incident_type,
        incident.rego,
        title,
        staff,
        status,
        policeStatus
      ]
        .join(" ")
        .toLowerCase();

      const matchesQuery = normalizedQuery ? haystack.includes(normalizedQuery) : true;
      const matchesType = typeFilter === "All" || incident.incident_type === typeFilter;
      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Draft" && incident.mode === "draft") ||
        (statusFilter === "Created" && incident.mode === "created") ||
        (statusFilter === "Police required" && incident.police_required) ||
        (statusFilter === "Waiting police email" &&
          policeStatus === "Submitted - waiting for email");

      return matchesQuery && matchesType && matchesStatus;
    });
  }, [incidents, query, statusFilter, typeFilter]);

  const incidentTypes = useMemo(
    () => ["All", ...Array.from(new Set(incidents.map((incident) => incident.incident_type)))],
    [incidents]
  );

  return (
    <div className="grid gap-5">
      <section className="rounded-md border border-slate-200 bg-white p-4 shadow-soft">
        <div className="grid gap-3 lg:grid-cols-[1fr_180px_220px_auto]">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className={`${inputClass} w-full pl-9`}
              placeholder="Search title, rego, staff, status"
            />
          </label>
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className={inputClass}
          >
            {incidentTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={inputClass}
          >
            <option>All</option>
            <option>Draft</option>
            <option>Created</option>
            <option>Police required</option>
            <option>Waiting police email</option>
          </select>
          <button
            type="button"
            onClick={refreshIncidents}
            className="focus-ring inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </button>
        </div>
      </section>

      {filteredIncidents.length ? (
        <section className="rounded-md border border-slate-200 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Incident</th>
                  <th className="px-4 py-3 font-semibold">Rego</th>
                  <th className="px-4 py-3 font-semibold">Staff</th>
                  <th className="px-4 py-3 font-semibold">Loss</th>
                  <th className="px-4 py-3 font-semibold">Evidence</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Saved</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredIncidents.map((incident) => {
                  const title = getString(incident.fields.title) || `${incident.incident_type} incident`;
                  const amount =
                    getString(incident.fields.amount_lost) ||
                    getString(incident.fields.amount_unpaid) ||
                    getString(incident.fields.iou_amount) ||
                    "0.00";
                  const policeStatus = getString(incident.fields.police_report_status);

                  return (
                    <tr key={incident.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-950">{title}</p>
                        <p className="text-xs text-slate-500">{incident.incident_type}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-950">
                        {incident.rego || getString(incident.fields.iou_vehicle_rego) || "-"}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {getString(incident.fields.staff_name) || "-"}
                      </td>
                      <td className="px-4 py-3 text-slate-950">${amount}</td>
                      <td className="px-4 py-3 text-slate-600">{incident.evidence.length}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <Badge tone={incident.mode === "draft" ? "warning" : "success"}>
                            {incident.mode === "draft" ? "Draft" : "Created"}
                          </Badge>
                          {incident.police_required ? <Badge tone="info">Police</Badge> : null}
                          {policeStatus === "Submitted - waiting for email" ? (
                            <Badge tone="warning">Waiting email</Badge>
                          ) : null}
                          {incident.add_to_watchlist ? <Badge tone="danger">Watchlist</Badge> : null}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{formatSavedDate(incident.saved_at)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <Link
                            href={`/incidents/${incident.id}`}
                            className="focus-ring inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            View
                          </Link>
                          <Link
                            href={`/incidents/${incident.id}/edit`}
                            className="focus-ring inline-flex items-center gap-1.5 rounded-md border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="rounded-md border border-dashed border-slate-300 bg-white p-8 text-center">
          <h2 className="text-lg font-semibold text-slate-950">No local incidents found</h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Create or save a draft incident first. Saved records appear here until Supabase sync is connected.
          </p>
          <Link
            href="/incidents/new"
            className="focus-ring mt-5 inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Add incident
          </Link>
        </section>
      )}
    </div>
  );
}
