"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { FormField } from "@/components/form-field";
import { type LocalIncident, upsertLocalIncident, useLocalIncidents } from "@/lib/local-incidents";

type LocalIncidentEditFormProps = {
  incidentId: string;
};

const inputClass = "focus-ring w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

function normalizeFields(fields: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(fields).map(([key, value]) => [key, typeof value === "string" ? value : String(value ?? "")])
  ) as Record<string, string>;
}

const commonFields = [
  ["incident_date", "Date", "date"],
  ["incident_time", "Time", "time"],
  ["store_location", "Store location", "text"],
  ["staff_name", "Staff name", "text"]
] as const;

const driveOffFields = [
  ["rego", "Vehicle rego / number plate", "text"],
  ["vehicle_make", "Make", "text"],
  ["vehicle_model", "Model", "text"],
  ["vehicle_colour", "Color", "text"],
  ["vehicle_build_year", "Year", "text"],
  ["pump_number", "Pump number", "text"],
  ["quantity", "Quantity", "number"],
  ["amount_lost", "Amount", "number"],
  ["paid_status", "Paid status", "text"],
  ["description", "Description", "text"],
  ["cctv_timestamp", "CCTV timestamp", "text"],
  ["police_reference_number", "Police reference number", "text"]
] as const;

const iouFields = [
  ["customer_name", "Customer name", "text"],
  ["customer_phone", "Phone number", "text"],
  ["iou_vehicle_rego", "Car rego number", "text"],
  ["iou_amount", "Amount owed", "number"],
  ["due_date", "Due date", "date"],
  ["paid_status", "Paid status", "text"],
  ["iou_reason", "Reason", "text"],
  ["iou_notes", "Notes", "text"],
  ["police_reference_number", "Police reference number", "text"]
] as const;

const otherFields = [
  ["title", "Title", "text"],
  ["amount_lost", "Amount lost", "number"],
  ["description", "Description", "text"],
  ["cctv_timestamp", "CCTV timestamp", "text"],
  ["police_reference_number", "Police reference number", "text"]
] as const;

export function LocalIncidentEditForm({ incidentId }: LocalIncidentEditFormProps) {
  const incidents = useLocalIncidents();
  const incident = useMemo(() => incidents.find((item) => item.id === incidentId) ?? null, [incidentId, incidents]);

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

  return <LoadedLocalIncidentEditForm key={incident.id} incident={incident} />;
}

function LoadedLocalIncidentEditForm({ incident }: { incident: LocalIncident }) {
  const [fields, setFields] = useState<Record<string, string>>(() => normalizeFields(incident.fields));
  const [mode, setMode] = useState<"draft" | "created">(() =>
    incident.mode === "draft" ? "created" : incident.mode
  );
  const [policeRequired, setPoliceRequired] = useState(() => Boolean(incident.police_required));
  const [addToWatchlist, setAddToWatchlist] = useState(() => Boolean(incident.add_to_watchlist));
  const [saved, setSaved] = useState(false);

  const editableFields = useMemo(
    () => {
      if (incident.incident_type === "Drive-off") {
        return driveOffFields;
      }

      if (incident.incident_type === "IOU") {
        return iouFields;
      }

      return otherFields;
    },
    [incident.incident_type]
  );

  function updateField(key: string, value: string) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  function saveIncident(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const rego = fields.rego || incident.rego;
    const updatedIncident: LocalIncident = {
      ...incident,
      mode,
      rego,
      add_to_watchlist: addToWatchlist,
      police_required: policeRequired,
      saved_at: new Date().toISOString(),
      fields: {
        ...incident.fields,
        ...fields,
        status: mode === "draft" ? "Draft" : getCreatedStatus(incident.incident_type, fields),
        police_required: policeRequired ? "true" : "false",
        add_to_watchlist: addToWatchlist ? "true" : "false"
      }
    };

    upsertLocalIncident(updatedIncident);
    setSaved(true);
  }

  return (
    <form onSubmit={saveIncident} className="grid gap-5">
      {saved ? (
        <section className="rounded-md border border-green-200 bg-green-50 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-green-700" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-green-950">Incident updated</h2>
              <p className="mt-1 text-sm text-green-800">Changes were saved in this browser.</p>
            </div>
          </div>
        </section>
      ) : null}

      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="text-base font-semibold text-slate-950">Edit incident</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <FormField label="Incident type">
            <input value={incident.incident_type} readOnly className={`${inputClass} bg-slate-50`} />
          </FormField>
          <FormField label="Save status">
            <select value={mode} onChange={(event) => setMode(event.target.value as "draft" | "created")} className={inputClass}>
              <option value="draft">Draft</option>
              <option value="created">Created</option>
            </select>
          </FormField>
          <FormField label="Police report status">
            <select
              value={fields.police_report_status ?? "Not submitted"}
              onChange={(event) => updateField("police_report_status", event.target.value)}
              className={inputClass}
            >
              <option>Not submitted</option>
              <option>Submitted - waiting for email</option>
              <option>Reference received</option>
            </select>
          </FormField>

          {commonFields.map(([key, label, type]) => (
            <FormField key={key} label={label}>
              <input
                type={type}
                value={fields[key] ?? ""}
                onChange={(event) => updateField(key, event.target.value)}
                className={inputClass}
              />
            </FormField>
          ))}

          {editableFields.map(([key, label, type]) => (
            <FormField key={key} label={label}>
              <input
                type={type}
                min={type === "number" ? "0" : undefined}
                step={type === "number" ? "0.01" : undefined}
                value={fields[key] ?? ""}
                onChange={(event) => updateField(key, event.target.value)}
                className={inputClass}
              />
            </FormField>
          ))}

          {incident.incident_type === "Drive-off" ? (
            <FormField label="Fuel type">
              <select
                value={fields.fuel_type ?? "ULP 91"}
                onChange={(event) => updateField("fuel_type", event.target.value)}
                className={inputClass}
              >
                <option>ULP 91</option>
                <option>ULP 95</option>
                <option>ULP 98</option>
                <option>E85</option>
                <option>Diesel</option>
              </select>
            </FormField>
          ) : null}

          <div className="flex items-end gap-4">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={policeRequired}
                onChange={(event) => setPoliceRequired(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              Police required
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={addToWatchlist}
                onChange={(event) => setAddToWatchlist(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              Watchlist
            </label>
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href={`/incidents/${incident.id}`}
          className="focus-ring inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          Save changes
        </button>
      </div>
    </form>
  );
}

function getCreatedStatus(incidentType: LocalIncident["incident_type"], fields: Record<string, string>) {
  if (incidentType === "IOU" && fields.paid_status === "Paid") {
    return "Paid";
  }

  if (incidentType === "Drive-off" && fields.paid_status === "Paid") {
    return "Paid";
  }

  return "Open";
}
