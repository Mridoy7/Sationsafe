"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Eye, FilePlus2, RefreshCw, Search, UserRoundSearch } from "lucide-react";
import { Badge } from "@/components/badge";
import {
  getIncidentAmount,
  getIncidentTitle,
  getString,
  useLocalIncidents,
  type LocalEvidence,
  type LocalIncident
} from "@/lib/local-incidents";
import { currency, formatDate } from "@/lib/utils";

type OffenderRow = {
  incident: LocalIncident;
  photo?: LocalEvidence;
  label: string;
  description: string;
  site: string;
  lastSeen: string;
  amount: number;
  repeatFlag: boolean;
};

const inputClass = "focus-ring w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

export function RepeatedOffendersList() {
  const localIncidents = useLocalIncidents();
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    return localIncidents
      .map((incident) => buildOffenderRow(incident))
      .filter((row): row is OffenderRow => Boolean(row))
      .sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));
  }, [localIncidents]);

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return rows;
    }

    return rows.filter((row) =>
      [
        row.label,
        row.description,
        row.site,
        row.incident.incident_type,
        getIncidentTitle(row.incident),
        getString(row.incident.fields.staff_name)
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [query, rows]);

  return (
    <div className="grid gap-5">
      <section className="rounded-md border border-slate-200 bg-white p-4 shadow-soft">
        <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className={`${inputClass} pl-9`}
              placeholder="Search offender, description, staff, site, or report"
            />
          </label>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("stationsafe-incidents-updated"))}
            className="focus-ring inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </button>
        </div>
      </section>

      {filteredRows.length ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredRows.map((row) => (
            <article key={row.incident.id} className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-soft">
              <div className="aspect-[4/3] bg-slate-100">
                {row.photo?.preview_url ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={row.photo.preview_url}
                      alt={row.photo.caption || row.label}
                      className="h-full w-full object-cover"
                    />
                  </>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-slate-500">
                    <UserRoundSearch className="h-12 w-12" aria-hidden="true" />
                    <p className="text-sm font-semibold">No face photo saved</p>
                  </div>
                )}
              </div>
              <div className="grid gap-4 p-4">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={row.repeatFlag ? "danger" : "warning"}>
                      {row.repeatFlag ? "Repeated offender" : "Person history"}
                    </Badge>
                    {row.photo ? <Badge tone="info">Photo evidence</Badge> : null}
                  </div>
                  <h2 className="mt-3 text-base font-semibold text-slate-950">{row.label}</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{row.description}</p>
                </div>

                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="font-medium text-slate-500">Last seen</dt>
                    <dd className="mt-1 text-slate-950">{formatDate(row.lastSeen)}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Site</dt>
                    <dd className="mt-1 text-slate-950">{row.site}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Incident</dt>
                    <dd className="mt-1 text-slate-950">{row.incident.incident_type}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Loss</dt>
                    <dd className="mt-1 text-slate-950">{currency(row.amount)}</dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/incidents/${row.incident.id}`}
                    className="focus-ring inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    View history
                  </Link>
                  <Link
                    href="/incidents/new"
                    className="focus-ring inline-flex items-center gap-1.5 rounded-md border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Add incident
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="rounded-md border border-dashed border-slate-300 bg-white p-8 text-center">
          <UserRoundSearch className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-slate-950">No repeated offenders yet</h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Mark a shoplifting report as a regular offender or upload evidence categorized as Person.
          </p>
          <Link
            href="/incidents/new"
            className="focus-ring mt-5 inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            Add incident
          </Link>
        </section>
      )}
    </div>
  );
}

function buildOffenderRow(incident: LocalIncident): OffenderRow | null {
  const personPhoto =
    incident.evidence.find(
      (item) => item.media_kind === "image" && item.image_category === "Person" && item.preview_url
    ) ||
    incident.evidence.find((item) => item.media_kind === "image" && item.image_category === "Person") ||
    incident.evidence.find((item) => item.media_kind === "image" && item.preview_url);
  const repeatFlag = getString(incident.fields.regular_offender) === "Yes";
  const hasPersonDetails = Boolean(
    getString(incident.fields.person_description) ||
      getString(incident.fields.clothing_description) ||
      getString(incident.fields.gender) ||
      getString(incident.fields.approximate_age)
  );

  if (incident.incident_type !== "Shoplifting" && !repeatFlag && !personPhoto && !hasPersonDetails) {
    return null;
  }

  const label =
    getString(incident.fields.customer_name) ||
    personPhoto?.caption ||
    getString(incident.fields.person_description).slice(0, 44) ||
    "Unknown offender";
  const description = [
    getString(incident.fields.person_description),
    getString(incident.fields.clothing_description),
    getString(incident.fields.gender),
    getString(incident.fields.approximate_age)
  ]
    .filter(Boolean)
    .join(" - ");

  return {
    incident,
    photo: personPhoto,
    label,
    description: description || getIncidentTitle(incident),
    site: getString(incident.fields.store_location) || "Site not recorded",
    lastSeen: getString(incident.fields.incident_date) || incident.saved_at.slice(0, 10),
    amount: getIncidentAmount(incident),
    repeatFlag
  };
}
