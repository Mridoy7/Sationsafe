"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { ImageCategory, IncidentType } from "@/lib/types";

export type LocalEvidence = {
  file_name: string;
  file_type: string;
  file_size: number;
  image_category: ImageCategory;
  caption: string;
  media_kind: "image" | "video";
  preview_url?: string;
  duration_seconds?: number;
};

export type LocalIncident = {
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

export const incidentStorageKey = "stationsafe_incidents";
export const incidentUpdatedEvent = "stationsafe-incidents-updated";

export function parseLocalIncidents(raw: string) {
  try {
    const incidents = JSON.parse(raw) as LocalIncident[];
    return Array.isArray(incidents) ? incidents : [];
  } catch {
    return [];
  }
}

export function getIncidentsSnapshot() {
  if (typeof window === "undefined") {
    return "[]";
  }

  return localStorage.getItem(incidentStorageKey) ?? "[]";
}

export function getServerIncidentsSnapshot() {
  return "[]";
}

export function subscribeIncidents(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", onStoreChange);
  window.addEventListener(incidentUpdatedEvent, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(incidentUpdatedEvent, onStoreChange);
  };
}

export function readLocalIncidents() {
  return parseLocalIncidents(getIncidentsSnapshot());
}

export function writeLocalIncidents(incidents: LocalIncident[]) {
  localStorage.setItem(incidentStorageKey, JSON.stringify(incidents));
  window.dispatchEvent(new Event(incidentUpdatedEvent));
}

export function upsertLocalIncident(incident: LocalIncident) {
  const existing = readLocalIncidents();
  const found = existing.some((item) => item.id === incident.id);
  const nextIncidents = found
    ? existing.map((item) => (item.id === incident.id ? incident : item))
    : [incident, ...existing];

  writeLocalIncidents(nextIncidents);
}

export function getString(value: unknown) {
  return typeof value === "string" ? value : "";
}

export function getNumber(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function getIncidentRego(incident: Pick<LocalIncident, "rego" | "fields">) {
  const fieldRego = getString(incident.fields.rego) || getString(incident.fields.iou_vehicle_rego);
  return String(incident.rego || fieldRego).trim().toUpperCase();
}

export function getIncidentTitle(incident: LocalIncident) {
  const title = getString(incident.fields.title);
  const rego = getIncidentRego(incident);
  return title || (rego ? `${rego} ${incident.incident_type}` : `${incident.incident_type} incident`);
}

export function getIncidentAmount(incident: LocalIncident) {
  return (
    getNumber(incident.fields.amount_lost) ||
    getNumber(incident.fields.amount_unpaid) ||
    getNumber(incident.fields.iou_amount)
  );
}

export function useLocalIncidents() {
  const snapshot = useSyncExternalStore(
    subscribeIncidents,
    getIncidentsSnapshot,
    getServerIncidentsSnapshot
  );

  return useMemo(() => parseLocalIncidents(snapshot), [snapshot]);
}
