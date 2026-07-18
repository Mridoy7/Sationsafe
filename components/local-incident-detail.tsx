"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CheckCircle2, Edit3, FileImage, ListChecks } from "lucide-react";
import { Badge } from "@/components/badge";
import { useCurrentSession } from "@/lib/local-auth";
import { getString, upsertLocalIncident, useLocalIncidents, type LocalIncident } from "@/lib/local-incidents";

type LocalIncidentDetailProps = {
  incidentId: string;
};

function formatSavedDate(value: string) {
  return new Intl.DateTimeFormat("en-AU", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

const fieldLabels: Record<string, string> = {
  incident_date: "Date",
  incident_time: "Time",
  store_location: "Store",
  staff_name: "Staff name",
  rego: "Vehicle rego",
  iou_vehicle_rego: "Car rego number",
  customer_name: "Customer name",
  customer_phone: "Phone number",
  iou_amount: "Amount owed",
  due_date: "Due date",
  paid_status: "Paid status",
  paid_at: "Paid at",
  iou_reason: "IOU reason",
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
  const incidents = useLocalIncidents();
  const incident = useMemo(() => incidents.find((item) => item.id === incidentId) ?? null, [incidentId, incidents]);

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
        <PaymentActions incident={incident} />
        <div className="flex items-center gap-2">
          <FileImage className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-950">Evidence</h2>
        </div>
        {incident.evidence.length ? (
          <div className="mt-4 grid gap-3">
            {incident.evidence.map((item) => (
              <div key={`${item.file_name}-${item.caption}`} className="rounded-md border border-slate-200 p-3">
                {item.preview_url && item.media_kind === "image" ? (
                  <div className="mb-3 aspect-video overflow-hidden rounded-md bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.preview_url}
                      alt={item.caption || item.file_name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}
                <p className="text-sm font-medium text-slate-950">{item.file_name}</p>
                <p className="mt-1 text-xs text-slate-500">{item.image_category}</p>
                {item.caption ? <p className="mt-2 text-sm text-slate-600">{item.caption}</p> : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-600">No evidence media saved.</p>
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

function PaymentActions({ incident }: { incident: LocalIncident }) {
  const session = useCurrentSession();
  const isPayable = incident.incident_type === "IOU" || incident.incident_type === "Drive-off";
  const paidStatus = getString(incident.fields.paid_status);
  const isPaid = paidStatus === "Paid" || getString(incident.fields.status) === "Paid";
  const canUpdatePayment = session?.role === "business_admin";

  if (!isPayable) return null;

  function markPaid() {
    const paidAt = new Date().toISOString();
    upsertLocalIncident({
      ...incident,
      saved_at: paidAt,
      add_to_watchlist: incident.incident_type === "Drive-off" ? false : incident.add_to_watchlist,
      fields: {
        ...incident.fields,
        paid_status: "Paid",
        paid_at: paidAt,
        status: "Paid"
      }
    });
  }

  function markUnpaid() {
    const savedAt = new Date().toISOString();
    upsertLocalIncident({
      ...incident,
      saved_at: savedAt,
      add_to_watchlist: incident.incident_type === "Drive-off" ? true : incident.add_to_watchlist,
      fields: {
        ...incident.fields,
        paid_status: "Unpaid",
        paid_at: "",
        status: "Open"
      }
    });
  }

  return (
    <section className="mb-5 rounded-md border border-green-200 bg-green-50 p-4">
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-5 w-5 text-green-700" aria-hidden="true" />
        <h2 className="text-base font-semibold text-green-950">Payment</h2>
      </div>
      <p className="mt-2 text-sm text-green-800">
        {isPaid
          ? "This report is marked as paid."
          : canUpdatePayment
            ? "If the customer comes back and pays, mark this report as paid."
            : "Only the business admin can mark Drive-off and IOU reports as paid."}
      </p>
      {canUpdatePayment ? (
        <div className="mt-4 grid gap-2">
          <button
            type="button"
            onClick={markPaid}
            disabled={isPaid}
            className="focus-ring rounded-md bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Mark {incident.incident_type} paid
          </button>
          {isPaid ? (
            <button
              type="button"
              onClick={markUnpaid}
              className="focus-ring rounded-md border border-green-300 bg-white px-4 py-2 text-sm font-semibold text-green-800 hover:bg-green-100"
            >
              Change back to unpaid
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
