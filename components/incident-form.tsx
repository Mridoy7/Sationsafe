"use client";

import { useState } from "react";
import {
  Car,
  CheckCircle2,
  ExternalLink,
  FileImage,
  MailCheck,
  Save,
  Trash2,
  UploadCloud
} from "lucide-react";
import { FormField } from "@/components/form-field";
import type { ImageCategory, IncidentType } from "@/lib/types";
import { useSiteLocations } from "@/lib/site-store";
import { cn } from "@/lib/utils";

type EvidenceDraft = {
  id: string;
  file: File;
  previewUrl: string;
  previewDataUrl?: string;
  category: ImageCategory;
  caption: string;
  mediaKind: "image" | "video";
  durationSeconds?: number;
};

type SaveMode = "draft" | "created";

type SavedIncidentNotice = {
  id: string;
  mode: SaveMode;
  title: string;
  evidenceCount: number;
  policeRequired: boolean;
  savedAt: string;
};

const incidentTypes: IncidentType[] = [
  "Shoplifting",
  "Drive-off",
  "IOU",
  "Suspicious activity",
  "Abusive customer",
  "Damage",
  "Other"
];

const imageCategories: ImageCategory[] = [
  "Vehicle",
  "Person",
  "Item",
  "CCTV",
  "Police confirmation",
  "Video",
  "Other"
];

const inputClass = "focus-ring w-full rounded-md border border-slate-300 px-3 py-2 text-sm";
const ntPoliceReportUrl = "https://pfes.nt.gov.au/form/report-online";

type IncidentFormProps = {
  initialRego?: string;
};

export function IncidentForm({ initialRego = "" }: IncidentFormProps) {
  const sites = useSiteLocations();
  const [incidentType, setIncidentType] = useState<IncidentType>("Drive-off");
  const [rego, setRego] = useState(initialRego.toUpperCase());
  const [addToWatchlist, setAddToWatchlist] = useState(true);
  const [policeRequired, setPoliceRequired] = useState(true);
  const [evidence, setEvidence] = useState<EvidenceDraft[]>([]);
  const [savedNotice, setSavedNotice] = useState<SavedIncidentNotice | null>(null);
  const [formError, setFormError] = useState("");

  const isShoplifting = incidentType === "Shoplifting";
  const today = getDateInputValue(new Date());
  const sevenDaysAgo = getDateInputValue(getDaysAgo(7));

  function getVideoDuration(file: File) {
    return new Promise<number>((resolve, reject) => {
      const video = document.createElement("video");
      const objectUrl = URL.createObjectURL(file);

      video.preload = "metadata";
      video.onloadedmetadata = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(video.duration);
      };
      video.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Unable to read video duration."));
      };
      video.src = objectUrl;
    });
  }

  async function handleFiles(files: FileList | null) {
    if (!files) {
      return;
    }

    const nextFiles: EvidenceDraft[] = [];

    for (const file of Array.from(files)) {
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");

      if (!isImage && !isVideo) {
        continue;
      }

      let durationSeconds: number | undefined;

      if (isVideo) {
        durationSeconds = await getVideoDuration(file);
        if (durationSeconds > 60) {
          window.alert(`${file.name} is longer than 1 minute. Please upload a shorter video.`);
          continue;
        }
      }

      const previewUrl = URL.createObjectURL(file);
      const previewDataUrl = isImage ? await readFileAsDataUrl(file) : undefined;

      nextFiles.push({
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        file,
        previewUrl,
        previewDataUrl,
        category: (isVideo ? "Video" : "Other") as ImageCategory,
        caption: "",
        mediaKind: isVideo ? "video" : "image",
        durationSeconds
      });
    }

    setEvidence((current) => [...current, ...nextFiles]);
  }

  function updateEvidence(id: string, patch: Partial<Pick<EvidenceDraft, "category" | "caption">>) {
    setEvidence((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function removeEvidence(id: string) {
    setEvidence((current) => {
      const target = current.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return current.filter((item) => item.id !== id);
    });
  }

  function persistIncident(form: HTMLFormElement, mode: SaveMode) {
    const formData = new FormData(form);
    const incidentDate = String(formData.get("incident_date") || "");

    if (incidentType === "Drive-off" && isOlderThanDays(incidentDate, 7)) {
      setFormError("Drive-off reports can only be created for the last 7 days.");
      return;
    }

    setFormError("");
    const incidentId = savedNotice?.id ?? `local-${Date.now()}`;
    const title = String(
      formData.get("title") ||
        (incidentType === "Drive-off" && rego ? `${rego} drive-off` : `${incidentType} incident`)
    );
    const savedAt = new Date().toISOString();
    const selectedStatus = String(formData.get("status") || "");
    const selectedPaidStatus = String(formData.get("paid_status") || "");
    const fields = {
      ...Object.fromEntries(formData.entries()),
      status:
        mode === "draft"
          ? "Draft"
          : selectedPaidStatus === "Paid"
            ? "Paid"
            : selectedStatus || "Open"
    };
    const payload = {
      id: incidentId,
      mode,
      incident_type: incidentType,
      rego,
      add_to_watchlist: addToWatchlist,
      police_required: policeRequired,
      saved_at: savedAt,
      fields,
      evidence: evidence.map((item) => ({
        file_name: item.file.name,
        file_type: item.file.type,
        file_size: item.file.size,
        image_category: item.category,
        caption: item.caption,
        media_kind: item.mediaKind,
        preview_url: item.previewDataUrl,
        duration_seconds: item.durationSeconds
      }))
    };

    const existing = JSON.parse(localStorage.getItem("stationsafe_incidents") ?? "[]") as Array<{ id?: string }>;
    const nextIncidents = existing.some((item) => item.id === incidentId)
      ? existing.map((item) => (item.id === incidentId ? payload : item))
      : [payload, ...existing];
    localStorage.setItem("stationsafe_incidents", JSON.stringify(nextIncidents));
    window.dispatchEvent(new Event("stationsafe-incidents-updated"));
    setSavedNotice({
      id: incidentId,
      mode,
      title,
      evidenceCount: evidence.length,
      policeRequired,
      savedAt
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    persistIncident(event.currentTarget, "created");
  }

  function handleSaveDraft(event: React.MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form;
    if (form) {
      persistIncident(form, "draft");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      {savedNotice ? (
        <section className="rounded-md border border-green-200 bg-green-50 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-700" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-green-950">
                {savedNotice.mode === "draft" ? "Draft saved" : "Incident created"}
              </h2>
              <p className="mt-1 text-sm leading-6 text-green-800">
                {savedNotice.title} was saved locally with {savedNotice.evidenceCount} evidence
                image{savedNotice.evidenceCount === 1 ? "" : "s"}.{" "}
                {savedNotice.policeRequired
                  ? "Police reference can be updated after the staff email arrives."
                  : "It is ready for manager review or Supabase sync."}
              </p>
              <p className="mt-1 text-xs text-green-700">Local ID: {savedNotice.id}</p>
            </div>
          </div>
        </section>
      ) : null}

      {formError ? (
        <section className="rounded-md border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
          {formError}
        </section>
      ) : null}

      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="text-base font-semibold text-slate-950">Incident details</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <FormField label="Incident type">
            <select
              name="incident_type"
              value={incidentType}
              onChange={(event) => {
                const nextType = event.target.value as IncidentType;
                setIncidentType(nextType);
                setPoliceRequired(nextType === "Drive-off");
              }}
              className={inputClass}
            >
              {incidentTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Date">
            <input
              name="incident_date"
              type="date"
              defaultValue={today}
              min={incidentType === "Drive-off" ? sevenDaysAgo : undefined}
              max={today}
              className={inputClass}
            />
          </FormField>
          <FormField label="Time">
            <input name="incident_time" type="time" defaultValue="12:00" className={inputClass} />
          </FormField>
          <FormField
            label="Site location"
            hint={sites.length ? "Sites are managed by admin in Settings." : "Admin needs to add a site in Settings."}
          >
            <select name="store_location" className={inputClass} disabled={!sites.length}>
              {sites.length ? (
                sites.map((site) => (
                  <option key={site.id} value={site.site_name}>
                    {site.site_name}
                  </option>
                ))
              ) : (
                <option value="">No site created yet</option>
              )}
            </select>
          </FormField>
          <FormField label="Staff name">
            <input name="staff_name" className={inputClass} placeholder="Name on shift" />
          </FormField>
          {incidentType !== "Drive-off" ? (
            <>
              <FormField label="Amount lost">
                <input
                  name="amount_lost"
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  placeholder="0.00"
                />
              </FormField>
              {isShoplifting ? (
                <input type="hidden" name="title" value="Shoplifting incident" />
              ) : (
                <div className="md:col-span-2 xl:col-span-3">
                  <FormField label="Title">
                    <input name="title" className={inputClass} placeholder="Short incident summary" />
                  </FormField>
                </div>
              )}
              <div className="md:col-span-2 xl:col-span-3">
                <FormField label="Description">
                  <textarea
                    rows={4}
                    name="description"
                    className={inputClass}
                    placeholder="Record what happened, who was involved, and what evidence is available."
                  />
                </FormField>
              </div>
              {!isShoplifting ? (
                <FormField label="CCTV timestamp">
                  <input name="cctv_timestamp" className={inputClass} placeholder="Camera and time range" />
                </FormField>
              ) : null}
              <FormField label="Status">
                <select name="status" className={inputClass}>
                  <option>Open</option>
                  <option>Pending</option>
                  <option>Reported to Police</option>
                  <option>Resolved</option>
                </select>
              </FormField>
              <div className="flex items-end gap-4">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    name="police_required"
                    checked={policeRequired}
                    onChange={(event) => setPoliceRequired(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  Police required
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    name="insurance_required"
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  Insurance required
                </label>
              </div>
            </>
          ) : null}
        </div>
      </section>

      {incidentType === "Drive-off" ? (
        <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2">
            <Car className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-950">Drive-off vehicle</h2>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <FormField label="Vehicle rego / number plate">
              <input
                name="rego"
                value={rego}
                onChange={(event) => setRego(event.target.value.toUpperCase())}
                className={inputClass}
                placeholder="CE99NK"
              />
            </FormField>
            <FormField label="Make">
              <input name="vehicle_make" className={inputClass} />
            </FormField>
            <FormField label="Model">
              <input name="vehicle_model" className={inputClass} />
            </FormField>
            <FormField label="Color">
              <input name="vehicle_colour" className={inputClass} />
            </FormField>
            <FormField label="Year">
              <input
                name="vehicle_build_year"
                className={inputClass}
                placeholder="2020"
              />
            </FormField>
            <FormField label="Pump number">
              <input name="pump_number" className={inputClass} placeholder="4" />
            </FormField>
            <FormField label="Fuel type">
              <select name="fuel_type" className={inputClass}>
                <option>ULP 91</option>
                <option>ULP 95</option>
                <option>ULP 98</option>
                <option>E85</option>
                <option>Diesel</option>
              </select>
            </FormField>
            <FormField label="Quantity">
              <input
                name="quantity"
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                placeholder="Litres"
              />
            </FormField>
            <FormField label="Amount">
              <input name="amount_lost" type="number" min="0" step="0.01" className={inputClass} />
            </FormField>
            <div className="md:col-span-2">
              <FormField label="Description">
                <input
                  name="description"
                  className={inputClass}
                  placeholder="Vehicle, driver, direction of travel, or other details"
                />
              </FormField>
            </div>
            <div className="md:col-span-2">
              <FormField label="CCTV timestamp">
                <input name="cctv_timestamp" className={inputClass} placeholder="Camera and time range" />
              </FormField>
            </div>
            <FormField label="Status">
              <select name="status" className={inputClass}>
                <option>Open</option>
                <option>Pending</option>
                <option>Reported to Police</option>
                <option>Resolved</option>
              </select>
            </FormField>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="add_to_watchlist"
              checked={addToWatchlist}
              onChange={(event) => setAddToWatchlist(event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            Add vehicle to drive-off watchlist
          </label>

          <div className="mt-5 rounded-md border border-blue-200 bg-blue-50 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-blue-950">Police report</h3>
                <p className="mt-1 text-sm leading-6 text-blue-800">
                  Open the police report in another tab, then enter the reference number after the
                  report is completed or received by email.
                </p>
              </div>
              <a
                href={ntPoliceReportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Open police report in new tab
              </a>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <FormField label="Police reference number">
                <input
                  name="police_reference_number"
                  className={inputClass}
                  placeholder="Enter after report is done"
                />
              </FormField>
              <FormField label="Police report status">
                <select name="police_report_status" className={inputClass}>
                  <option>Not submitted</option>
                  <option>Submitted - waiting for email</option>
                  <option>Reference received</option>
                </select>
              </FormField>
            </div>
          </div>
          <input type="hidden" name="police_required" value="true" />
          <input type="hidden" name="paid_status" value="Unpaid" />
          <input type="hidden" name="title" value={rego ? `${rego} drive-off` : "Drive-off incident"} />
          <input type="hidden" name="insurance_required" value="false" />
        </section>
      ) : null}

      {incidentType === "Shoplifting" ? (
        <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="text-base font-semibold text-slate-950">Shoplifting report</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <FormField label="Gender">
              <select name="gender" className={inputClass}>
                <option>Unknown</option>
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </FormField>
            <FormField label="Approximate age">
              <input name="approximate_age" className={inputClass} placeholder="Approximate age range" />
            </FormField>
            <FormField label="Regular offender">
              <select name="regular_offender" className={inputClass}>
                <option>No</option>
                <option>Yes</option>
                <option>Unknown</option>
              </select>
            </FormField>
            <div className="md:col-span-2">
              <FormField label="Clothing description">
                <input name="clothing_description" className={inputClass} />
              </FormField>
            </div>
            <div className="md:col-span-2 xl:col-span-4">
              <FormField label="Person description">
                <textarea name="person_description" rows={3} className={inputClass} />
              </FormField>
            </div>
          </div>
        </section>
      ) : null}

      {incidentType === "IOU" ? (
        <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="text-base font-semibold text-slate-950">IOU record</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <FormField label="Customer name">
              <input name="customer_name" className={inputClass} />
            </FormField>
            <FormField label="Phone number">
              <input name="customer_phone" className={inputClass} />
            </FormField>
            <FormField label="Car rego number">
              <input name="iou_vehicle_rego" className={inputClass} />
            </FormField>
            <FormField label="Amount owed">
              <input name="iou_amount" type="number" min="0" step="0.01" className={inputClass} />
            </FormField>
            <FormField label="Due date">
              <input name="due_date" type="date" className={inputClass} />
            </FormField>
            <FormField label="Paid status">
              <select name="paid_status" className={inputClass}>
                <option>Unpaid</option>
                <option>Paid</option>
              </select>
            </FormField>
            <div className="md:col-span-2">
              <FormField label="Reason">
                <input name="iou_reason" className={inputClass} />
              </FormField>
            </div>
            <div className="md:col-span-2 xl:col-span-4">
              <FormField label="Notes">
                <textarea name="iou_notes" rows={3} className={inputClass} />
              </FormField>
            </div>
          </div>
        </section>
      ) : null}

      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex items-center gap-2">
          <FileImage className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-950">Evidence photos and videos</h2>
        </div>
        <label className="focus-ring mt-5 flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center hover:bg-slate-100">
          <UploadCloud className="h-8 w-8 text-slate-500" aria-hidden="true" />
          <span className="mt-2 text-sm font-semibold text-slate-950">Upload photos or videos</span>
          <span className="mt-1 text-xs text-slate-500">
            Videos must be 1 minute or less. Preview, categorize, caption, and remove files before saving.
          </span>
          <input
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={(event) => void handleFiles(event.target.files)}
            className="sr-only"
          />
        </label>

        {evidence.length ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {evidence.map((item) => (
              <article key={item.id} className="rounded-md border border-slate-200 p-3">
                <div className="relative aspect-video overflow-hidden rounded-md bg-slate-100">
                  {item.mediaKind === "video" ? (
                    <video src={item.previewUrl} controls className="h-full w-full object-cover" />
                  ) : (
                    <>
                      {/* Blob previews are local browser URLs, so Next image optimization is not useful here. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.previewUrl}
                        alt={item.file.name}
                        className="h-full w-full object-cover"
                      />
                    </>
                  )}
                </div>
                <div className="mt-3 grid gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-medium text-slate-950">{item.file.name}</p>
                    <button
                      type="button"
                      onClick={() => removeEvidence(item.id)}
                      className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50"
                      aria-label={`Remove ${item.file.name}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <select
                    value={item.category}
                    onChange={(event) =>
                      updateEvidence(item.id, { category: event.target.value as ImageCategory })
                    }
                    className={cn(inputClass, "bg-white")}
                  >
                    {imageCategories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                  <input
                    value={item.caption}
                    onChange={(event) => updateEvidence(item.id, { caption: event.target.value })}
                    className={inputClass}
                    placeholder="Caption or evidence note"
                  />
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </section>

      {policeRequired && incidentType !== "Drive-off" ? (
        <section className="rounded-md border border-blue-200 bg-blue-50 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-blue-950">Police report workflow</h2>
              <p className="mt-1 text-sm leading-6 text-blue-800">
                Open the official NT Police online report, submit the report externally, then
                return here when the reference number arrives by email.
              </p>
            </div>
            <a
              href={ntPoliceReportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Open police report in new tab
            </a>
          </div>
          <div className="mt-4 rounded-md border border-blue-200 bg-white p-4">
            <div className="flex items-start gap-3">
              <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-slate-950">Waiting for email reference</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Staff can save the incident as pending police reference, then update this box
                  once PFES sends the report number to their email.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <FormField label="Police report status">
              <select name="police_report_status" className={inputClass}>
                <option>Not submitted</option>
                <option>Submitted - waiting for email</option>
                <option>Reference received</option>
              </select>
            </FormField>
            <FormField label="Police reference number">
              <input
                name="police_reference_number"
                className={inputClass}
                placeholder="Enter when received by email"
              />
            </FormField>
            <FormField label="Reported date">
              <input name="reported_date" type="date" className={inputClass} />
            </FormField>
            <FormField label="Reported by">
              <input name="reported_by" className={inputClass} placeholder="Staff member" />
            </FormField>
            <div className="md:col-span-2 xl:col-span-4">
              <FormField label="Police report notes">
                <textarea
                  rows={3}
                  name="police_report_notes"
                  className={inputClass}
                  placeholder="Add email confirmation notes, follow-up details, or the staff email used for the report."
                />
              </FormField>
            </div>
          </div>
        </section>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={handleSaveDraft}
          className="focus-ring rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Save className="mr-2 inline h-4 w-4 align-text-bottom" aria-hidden="true" />
          Save draft
        </button>
        <button
          type="submit"
          className="focus-ring rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Create incident
        </button>
      </div>
    </form>
  );
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(new Error("Unable to read image preview."));
    reader.readAsDataURL(file);
  });
}

function getDateInputValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getDaysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

function isOlderThanDays(value: string, days: number) {
  if (!value) return false;
  const selected = new Date(`${value}T00:00:00`);
  const oldestAllowed = getDaysAgo(days);
  oldestAllowed.setHours(0, 0, 0, 0);
  return selected < oldestAllowed;
}
