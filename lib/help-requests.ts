"use client";

import { useMemo, useSyncExternalStore } from "react";

export type HelpRequest = {
  id: string;
  business_id: string;
  business_name: string;
  requester_id: string;
  requester_name: string;
  requester_email: string;
  subject: string;
  message: string;
  status: "Open" | "Resolved";
  created_at: string;
  resolved_at?: string;
};

const helpStorageKey = "stationsafe_help_requests";
const helpUpdatedEvent = "stationsafe-help-updated";

function parseJson<T>(raw: string | null, fallback: T) {
  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getHelpSnapshot() {
  if (typeof window === "undefined") {
    return "[]";
  }

  return localStorage.getItem(helpStorageKey) ?? "[]";
}

function getServerHelpSnapshot() {
  return "[]";
}

function subscribeHelp(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", onStoreChange);
  window.addEventListener(helpUpdatedEvent, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(helpUpdatedEvent, onStoreChange);
  };
}

export function readHelpRequests() {
  if (typeof window === "undefined") {
    return [];
  }

  return parseJson<HelpRequest[]>(localStorage.getItem(helpStorageKey), []);
}

export function writeHelpRequests(requests: HelpRequest[]) {
  localStorage.setItem(helpStorageKey, JSON.stringify(requests));
  window.dispatchEvent(new Event(helpUpdatedEvent));
}

export function useHelpRequests() {
  const snapshot = useSyncExternalStore(subscribeHelp, getHelpSnapshot, getServerHelpSnapshot);
  return useMemo(() => parseJson<HelpRequest[]>(snapshot, []), [snapshot]);
}
