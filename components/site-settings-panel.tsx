"use client";

import { useState } from "react";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { FormField } from "@/components/form-field";
import type { SiteLocation } from "@/lib/site-store";
import { useSiteLocations, writeSites } from "@/lib/site-store";

const inputClass = "focus-ring w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

type SiteDraft = {
  site_name: string;
  address: string;
  manager_name: string;
  contact_number: string;
};

const emptyDraft: SiteDraft = {
  site_name: "",
  address: "",
  manager_name: "",
  contact_number: ""
};

export function SiteSettingsPanel() {
  const sites = useSiteLocations();
  const [draft, setDraft] = useState<SiteDraft>(emptyDraft);

  function updateDraft(key: keyof SiteDraft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function addSite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const siteName = draft.site_name.trim();

    if (!siteName) {
      return;
    }

    const nextSite: SiteLocation = {
      id: `site-${Date.now()}`,
      site_name: siteName,
      address: draft.address.trim(),
      manager_name: draft.manager_name.trim(),
      contact_number: draft.contact_number.trim(),
      created_at: new Date().toISOString()
    };

    writeSites([nextSite, ...sites]);
    setDraft(emptyDraft);
  }

  function deleteSite(siteId: string) {
    writeSites(sites.filter((site) => site.id !== siteId));
  }

  return (
    <div className="grid gap-6">
      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-950">Site locations</h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Admin-created sites appear in incident forms and report filters.
        </p>

        <form onSubmit={addSite} className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <FormField label="Site name">
            <input
              value={draft.site_name}
              onChange={(event) => updateDraft("site_name", event.target.value)}
              className={inputClass}
              placeholder="StationSafe Palmerston"
            />
          </FormField>
          <FormField label="Address">
            <input
              value={draft.address}
              onChange={(event) => updateDraft("address", event.target.value)}
              className={inputClass}
              placeholder="Street, suburb, state"
            />
          </FormField>
          <FormField label="Manager">
            <input
              value={draft.manager_name}
              onChange={(event) => updateDraft("manager_name", event.target.value)}
              className={inputClass}
              placeholder="Manager name"
            />
          </FormField>
          <FormField label="Contact">
            <input
              value={draft.contact_number}
              onChange={(event) => updateDraft("contact_number", event.target.value)}
              className={inputClass}
              placeholder="Phone number"
            />
          </FormField>
          <div className="md:col-span-2 xl:col-span-4">
            <button
              type="submit"
              className="focus-ring inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add site
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="text-base font-semibold text-slate-950">Active sites</h2>
        {sites.length ? (
          <div className="mt-4 overflow-x-auto rounded-md border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Site</th>
                  <th className="px-4 py-3 font-semibold">Address</th>
                  <th className="px-4 py-3 font-semibold">Manager</th>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sites.map((site) => (
                  <tr key={site.id}>
                    <td className="px-4 py-3 font-medium text-slate-950">{site.site_name}</td>
                    <td className="px-4 py-3 text-slate-600">{site.address || "-"}</td>
                    <td className="px-4 py-3 text-slate-600">{site.manager_name || "-"}</td>
                    <td className="px-4 py-3 text-slate-600">{site.contact_number || "-"}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => deleteSite(site.id)}
                        className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50"
                        aria-label={`Delete ${site.site_name}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-4 rounded-md border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
            No sites have been created yet. Add a site above before staff record incidents by site.
          </div>
        )}
      </section>
    </div>
  );
}
