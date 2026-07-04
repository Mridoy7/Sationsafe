"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Download, Filter, RotateCcw, Search } from "lucide-react";
import { Badge } from "@/components/badge";
import { FormField } from "@/components/form-field";
import { incidents, stores } from "@/lib/mock-data";
import { useSiteLocations } from "@/lib/site-store";
import type { IncidentType } from "@/lib/types";
import { currency, formatDate } from "@/lib/utils";

type LocalIncident = {
  id: string;
  mode: "draft" | "created";
  incident_type: IncidentType;
  rego: string;
  police_required: boolean;
  saved_at: string;
  fields: Record<string, unknown>;
  evidence: unknown[];
};

type ReportRow = {
  id: string;
  incidentType: string;
  title: string;
  date: string;
  time: string;
  store: string;
  staff: string;
  rego: string;
  amount: number;
  status: string;
  policeReported: boolean;
  policeReference: string;
  source: "Mock" | "Local";
};

type ReportFilters = {
  search: string;
  startDate: string;
  endDate: string;
  incidentType: string;
  store: string;
  staff: string;
  rego: string;
  status: string;
  policeReported: string;
};

const storageKey = "stationsafe_incidents";
const inputClass = "focus-ring w-full rounded-md border border-slate-300 px-3 py-2 text-sm";
const incidentTypes = [
  "All types",
  "Shoplifting",
  "Drive-off",
  "IOU",
  "Suspicious activity",
  "Abusive customer",
  "Damage",
  "Other"
];
const defaultFilters: ReportFilters = {
  search: "",
  startDate: "",
  endDate: "",
  incidentType: "All types",
  store: "All stores",
  staff: "",
  rego: "",
  status: "Any status",
  policeReported: "All"
};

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

function getString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function getNumber(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function buildMockRows(): ReportRow[] {
  return incidents.map((incident) => {
    const store = stores.find((item) => item.id === incident.store_id);

    return {
      id: incident.id,
      incidentType: incident.incident_type,
      title: incident.title,
      date: incident.incident_date,
      time: incident.incident_time,
      store: store?.store_name ?? "Unknown store",
      staff: incident.staff_id,
      rego: incident.incident_type === "Drive-off" ? "NT42HF" : "",
      amount: incident.amount_lost,
      status: incident.status,
      policeReported: incident.police_required,
      policeReference: "",
      source: "Mock"
    };
  });
}

function buildLocalRows(localIncidents: LocalIncident[]): ReportRow[] {
  return localIncidents.map((incident) => {
    const rego =
      incident.rego ||
      getString(incident.fields.rego) ||
      getString(incident.fields.iou_vehicle_rego);
    const title =
      getString(incident.fields.title) ||
      (rego ? `${rego} ${incident.incident_type}` : `${incident.incident_type} incident`);
    const policeStatus = getString(incident.fields.police_report_status);
    const policeReference = getString(incident.fields.police_reference_number);

    return {
      id: incident.id,
      incidentType: incident.incident_type,
      title,
      date: getString(incident.fields.incident_date) || incident.saved_at.slice(0, 10),
      time: getString(incident.fields.incident_time),
      store: getString(incident.fields.store_location) || "Not recorded",
      staff: getString(incident.fields.staff_name) || "Not recorded",
      rego,
      amount:
        getNumber(incident.fields.amount_lost) ||
        getNumber(incident.fields.amount_unpaid) ||
        getNumber(incident.fields.iou_amount),
      status: getString(incident.fields.status) || (incident.mode === "draft" ? "Draft" : "Created"),
      policeReported:
        incident.police_required ||
        policeStatus === "Reference received" ||
        Boolean(policeReference),
      policeReference,
      source: "Local"
    };
  });
}

export function ReportFilterPanel() {
  const sites = useSiteLocations();
  const incidentSnapshot = useSyncExternalStore(
    subscribeIncidents,
    getIncidentsSnapshot,
    getServerIncidentsSnapshot
  );
  const localIncidents = useMemo(() => parseIncidents(incidentSnapshot), [incidentSnapshot]);
  const rows = useMemo(() => [...buildMockRows(), ...buildLocalRows(localIncidents)], [localIncidents]);
  const storeOptions = useMemo(() => {
    return Array.from(
      new Set([
        ...sites.map((site) => site.site_name),
        ...rows.map((row) => row.store).filter((store) => store && store !== "Not recorded")
      ])
    ).sort((first, second) => first.localeCompare(second));
  }, [rows, sites]);

  const [filters, setFilters] = useState<ReportFilters>(defaultFilters);
  const [appliedFilters, setAppliedFilters] = useState<ReportFilters>(defaultFilters);

  function updateFilter(key: keyof ReportFilters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function applyFilters() {
    setAppliedFilters(filters);
  }

  function resetFilters() {
    setFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
  }

  const filteredRows = useMemo(() => {
    const normalizedSearch = appliedFilters.search.trim().toLowerCase();
    const normalizedStaff = appliedFilters.staff.trim().toLowerCase();
    const normalizedRego = appliedFilters.rego.trim().toLowerCase();

    return rows.filter((row) => {
      const haystack = [
        row.id,
        row.incidentType,
        row.title,
        row.store,
        row.staff,
        row.rego,
        row.status,
        row.policeReference
      ]
        .join(" ")
        .toLowerCase();
      const matchesSearch = normalizedSearch ? haystack.includes(normalizedSearch) : true;
      const matchesStartDate = appliedFilters.startDate ? row.date >= appliedFilters.startDate : true;
      const matchesEndDate = appliedFilters.endDate ? row.date <= appliedFilters.endDate : true;
      const matchesType =
        appliedFilters.incidentType === "All types" || row.incidentType === appliedFilters.incidentType;
      const matchesStore = appliedFilters.store === "All stores" || row.store === appliedFilters.store;
      const matchesStaff = normalizedStaff ? row.staff.toLowerCase().includes(normalizedStaff) : true;
      const matchesRego = normalizedRego ? row.rego.toLowerCase().includes(normalizedRego) : true;
      const matchesStatus = appliedFilters.status === "Any status" || row.status === appliedFilters.status;
      const matchesPolice =
        appliedFilters.policeReported === "All" ||
        (appliedFilters.policeReported === "Reported" && row.policeReported) ||
        (appliedFilters.policeReported === "Unreported" && !row.policeReported);

      return (
        matchesSearch &&
        matchesStartDate &&
        matchesEndDate &&
        matchesType &&
        matchesStore &&
        matchesStaff &&
        matchesRego &&
        matchesStatus &&
        matchesPolice
      );
    });
  }, [appliedFilters, rows]);

  const totalLoss = filteredRows.reduce((sum, row) => sum + row.amount, 0);

  return (
    <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
      <h2 className="text-base font-semibold text-slate-950">Report filters</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="md:col-span-2 xl:col-span-4">
          <FormField label="Search reports">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={filters.search}
                onChange={(event) => updateFilter("search", event.target.value)}
                className={`${inputClass} pl-9`}
                placeholder="Search incident ID, rego, staff, police reference, or keyword"
              />
            </div>
          </FormField>
        </div>
        <FormField label="Start date">
          <input
            type="date"
            value={filters.startDate}
            onChange={(event) => updateFilter("startDate", event.target.value)}
            className={inputClass}
          />
        </FormField>
        <FormField label="End date">
          <input
            type="date"
            value={filters.endDate}
            onChange={(event) => updateFilter("endDate", event.target.value)}
            className={inputClass}
          />
        </FormField>
        <FormField label="Incident type">
          <select
            value={filters.incidentType}
            onChange={(event) => updateFilter("incidentType", event.target.value)}
            className={inputClass}
          >
            {incidentTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Site location">
          <select
            value={filters.store}
            onChange={(event) => updateFilter("store", event.target.value)}
            className={inputClass}
          >
            <option>All stores</option>
            {storeOptions.map((storeItem) => (
              <option key={storeItem}>{storeItem}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Staff member">
          <input
            value={filters.staff}
            onChange={(event) => updateFilter("staff", event.target.value)}
            className={inputClass}
            placeholder="Name or email"
          />
        </FormField>
        <FormField label="Vehicle rego">
          <input
            value={filters.rego}
            onChange={(event) => updateFilter("rego", event.target.value.toUpperCase())}
            className={inputClass}
            placeholder="Registration"
          />
        </FormField>
        <FormField label="Status">
          <select
            value={filters.status}
            onChange={(event) => updateFilter("status", event.target.value)}
            className={inputClass}
          >
            <option>Any status</option>
            <option>Open</option>
            <option>Pending</option>
            <option>Reported to Police</option>
            <option>Resolved</option>
            <option>Paid</option>
            <option>Draft</option>
            <option>Created</option>
          </select>
        </FormField>
        <FormField label="Police reported">
          <select
            value={filters.policeReported}
            onChange={(event) => updateFilter("policeReported", event.target.value)}
            className={inputClass}
          >
            <option>All</option>
            <option>Reported</option>
            <option>Unreported</option>
          </select>
        </FormField>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={applyFilters}
          className="focus-ring inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Filter className="h-4 w-4" aria-hidden="true" />
          Apply filter
        </button>
        <button
          type="button"
          onClick={resetFilters}
          className="focus-ring inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </button>
      </div>

      <div className="mt-6 grid gap-3 border-t border-slate-200 pt-5 sm:grid-cols-3">
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Results</p>
          <p className="mt-1 text-xl font-semibold text-slate-950">{filteredRows.length}</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total loss</p>
          <p className="mt-1 text-xl font-semibold text-slate-950">{currency(totalLoss)}</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Police reports</p>
          <p className="mt-1 text-xl font-semibold text-slate-950">
            {filteredRows.filter((row) => row.policeReported).length}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-semibold text-slate-950">Filtered results</h3>
        <p className="mt-1 text-sm text-slate-600">
          Check these results in the app before exporting.
        </p>
      </div>

      <div className="mt-3 overflow-x-auto rounded-md border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Incident</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Store</th>
              <th className="px-4 py-3 font-semibold">Staff</th>
              <th className="px-4 py-3 font-semibold">Rego</th>
              <th className="px-4 py-3 font-semibold">Loss</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredRows.map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-950">{row.title}</p>
                  <p className="text-xs text-slate-500">{row.incidentType}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {formatDate(row.date)} {row.time}
                </td>
                <td className="px-4 py-3 text-slate-600">{row.store}</td>
                <td className="px-4 py-3 text-slate-600">{row.staff}</td>
                <td className="px-4 py-3 font-medium text-slate-950">{row.rego || "-"}</td>
                <td className="px-4 py-3 text-slate-950">{currency(row.amount)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={row.status === "Open" || row.status === "Created" ? "success" : "warning"}>
                      {row.status}
                    </Badge>
                    {row.policeReported ? <Badge tone="info">Police</Badge> : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 border-t border-slate-200 pt-5">
        <h3 className="text-sm font-semibold text-slate-950">Export filtered result</h3>
        <p className="mt-1 text-sm text-slate-600">Exports use the report results currently shown above.</p>
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        {["PDF", "Excel", "CSV"].map((format) => (
          <button
            key={format}
            className="focus-ring inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export {format}
          </button>
        ))}
      </div>
    </section>
  );
}
