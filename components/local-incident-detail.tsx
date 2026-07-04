"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Edit3, FileImage, ListChecks } from "lucide-react";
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
  fields: Record<string, unknown>;
  evidence: LocalEvidence[];
};

type LocalIncidentDetailProps = {
  incidentId: string;
};

const storageKey = "stationsafe_incidents";

function readLocalIncidents() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as LocalIncident[]) : [];
  } catch {
    return [];
  }
}

function readLocalIncident(incidentId: string) {
  return readLocalIncidents().find((item) => item.id === incidentId) ?? null;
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

const fieldLabels: Record<string, string> = {
  incident_date: "Date",
  incident_time: "Time",
  store_location: "Store",
  staff_name: "Staff name",
  rego: "Vehicle rego",
  vehicle_make: "Make",
  vehicle_model: "Model",
  vehicle_colour: "Color",
  vehicle_build_year: "Year",
  pump_number: "Pump",
  fuel_type: "Fuel type",
  quantity: "Quantity",
  amount_lost: "Amount",
  description: "Description",
  cctv_timestamp: "CCTV timestamp",
  police_reference_number: "Police reference number",
  police_report_status: "Police report status"
};

export function LocalIncidentDetail({ incidentId }: LocalIncidentDetailProps) {
  const [incident] = useState<LocalIncident | null>(() => readLocalIncident(incidentId));

  const visibleFields = useMemo(() => {
    if (!incident) {
      return [];
    }

    return Object.entries(fieldLabels)
      .map(([key, label]) => ({ key, label, value: getString(incident.fields[key]) }))
      .filter((item) => item.value);
  }, [incident]);

  if (!incident) {
    return (
      <section className="rounded-md border border-dashed border-slate-300 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-950">Incident not found</h2>
        <p className="mt-2 text-sm text-slate-600">This local incident is not saved in this browser.</p>
        <Link
          href="/incidents"
          className="focus-ring mt-5 inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Back to incidents
        </Link>
      </section>
    );
  }

  const title =
    getString(incident.fields.title) ||
    (incident.rego ? `${incident.rego} ${incident.incident_type}` : `${incident.incident_type} incident`);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="info">{incident.incident_type}</Badge>
              <Badge tone={incident.mode === "draft" ? "warning" : "success"}>
                {incident.mode === "draft" ? "Draft" : "Created"}
              </Badge>
              {incident.police_required ? <Badge tone="info">Police</Badge> : null}
              {incident.add_to_watchlist ? <Badge tone="danger">Watchlist</Badge> : null}
            </div>
            <h2 className="mt-4 text-xl font-semibold text-slate-950">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">Saved {formatSavedDate(incident.saved_at)}</p>
          </div>
          <Link
            href={`/incidents/${incident.id}/edit`}
            className="focus-ring inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            Edit incident
          </Link>
        </div>

        <dl className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleFields.map((item) => (
            <div key={item.key}>
              <dt className="text-sm font-medium text-slate-500">{item.label}</dt>
              <dd className="mt-1 text-sm text-slate-950">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <aside className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex items-center gap-2">
          <FileImage className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-950">Evidence</h2>
        </div>
        {incident.evidence.length ? (
          <div className="mt-4 grid gap-3">
            {incident.evidence.map((item) => (
              <div key={`${item.file_name}-${item.caption}`} className="rounded-md border border-slate-200 p-3">
                <p className="text-sm font-medium text-slate-950">{item.file_name}</p>
                <p className="mt-1 text-xs text-slate-500">{item.image_category}</p>
                {item.caption ? <p className="mt-2 text-sm text-slate-600">{item.caption}</p> : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-600">No evidence images saved.</p>
        )}
        <Link
          href="/incidents"
          className="focus-ring mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ListChecks className="h-4 w-4" aria-hidden="true" />
          Back to incidents
        </Link>
      </aside>
    </div>
  );
}
