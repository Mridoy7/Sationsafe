"use client";

import { useMemo, useSyncExternalStore } from "react";

export type UserRole = "staff" | "manager" | "admin";

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  site: string;
  active: boolean;
  created_at: string;
};

export type CurrentSession = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  site: string;
};

const staffStorageKey = "stationsafe_staff_users";
const sessionStorageKey = "stationsafe_current_session";
const authUpdatedEvent = "stationsafe-auth-updated";

export const demoAdmin: StaffUser = {
  id: "demo-admin",
  name: "Demo Admin",
  email: "admin@stationsafe.local",
  password: "admin123",
  role: "admin",
  site: "All sites",
  active: true,
  created_at: "2026-07-04T00:00:00.000Z"
};

export const demoStaff: StaffUser = {
  id: "demo-staff",
  name: "Demo Staff",
  email: "staff@stationsafe.local",
  password: "staff123",
  role: "staff",
  site: "StationSafe Demo Site",
  active: true,
  created_at: "2026-07-04T00:00:00.000Z"
};

function notifyAuthChanged() {
  window.dispatchEvent(new Event(authUpdatedEvent));
}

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

export function readStaffUsers() {
  if (typeof window === "undefined") {
    return [demoAdmin, demoStaff];
  }

  const storedUsers = parseJson<StaffUser[]>(localStorage.getItem(staffStorageKey), []);
  const merged = [demoAdmin, demoStaff, ...storedUsers];
  const seen = new Set<string>();

  return merged.filter((user) => {
    const key = user.email.toLowerCase();
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

export function writeStaffUsers(users: StaffUser[]) {
  localStorage.setItem(
    staffStorageKey,
    JSON.stringify(users.filter((user) => !["demo-admin", "demo-staff"].includes(user.id)))
  );
  notifyAuthChanged();
}

export function signInLocal(email: string, password: string) {
  const user = readStaffUsers().find(
    (item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password
  );

  if (!user || !user.active) {
    return { error: "Invalid login or inactive staff access." };
  }

  const session: CurrentSession = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    site: user.site
  };

  localStorage.setItem(sessionStorageKey, JSON.stringify(session));
  notifyAuthChanged();
  return { session };
}

export function signOutLocal() {
  localStorage.removeItem(sessionStorageKey);
  notifyAuthChanged();
}

function getSessionSnapshot() {
  if (typeof window === "undefined") {
    return "";
  }

  return localStorage.getItem(sessionStorageKey) ?? "";
}

function getServerSessionSnapshot() {
  return "";
}

function subscribeAuth(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", onStoreChange);
  window.addEventListener(authUpdatedEvent, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(authUpdatedEvent, onStoreChange);
  };
}

export function useCurrentSession() {
  const snapshot = useSyncExternalStore(subscribeAuth, getSessionSnapshot, getServerSessionSnapshot);
  return useMemo(() => parseJson<CurrentSession | null>(snapshot, null), [snapshot]);
}

export function useStaffUsers() {
  const snapshot = useSyncExternalStore(
    subscribeAuth,
    () => JSON.stringify(readStaffUsers()),
    () => JSON.stringify([demoAdmin, demoStaff])
  );

  return useMemo(() => parseJson<StaffUser[]>(snapshot, [demoAdmin, demoStaff]), [snapshot]);
}
