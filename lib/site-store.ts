"use client";

import { useMemo, useSyncExternalStore } from "react";

export type SiteLocation = {
  id: string;
  site_name: string;
  address: string;
  manager_name: string;
  contact_number: string;
  created_at: string;
};

export const siteStorageKey = "stationsafe_sites";
export const siteUpdatedEvent = "stationsafe-sites-updated";

export function parseSites(raw: string) {
  try {
    const sites = JSON.parse(raw) as SiteLocation[];
    return Array.isArray(sites) ? sites : [];
  } catch {
    return [];
  }
}

export function getSitesSnapshot() {
  if (typeof window === "undefined") {
    return "[]";
  }

  return localStorage.getItem(siteStorageKey) ?? "[]";
}

export function getServerSitesSnapshot() {
  return "[]";
}

export function subscribeSites(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", onStoreChange);
  window.addEventListener(siteUpdatedEvent, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(siteUpdatedEvent, onStoreChange);
  };
}

export function writeSites(sites: SiteLocation[]) {
  localStorage.setItem(siteStorageKey, JSON.stringify(sites));
  window.dispatchEvent(new Event(siteUpdatedEvent));
}

export function useSiteLocations() {
  const siteSnapshot = useSyncExternalStore(
    subscribeSites,
    getSitesSnapshot,
    getServerSitesSnapshot
  );

  return useMemo(() => parseSites(siteSnapshot), [siteSnapshot]);
}
