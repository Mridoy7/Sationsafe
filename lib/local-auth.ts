"use client";

import { useMemo, useSyncExternalStore } from "react";

export type UserRole = "staff" | "manager" | "business_admin" | "product_admin" | "admin";

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  site: string;
  sites?: string[];
  business_id?: string;
  business_name?: string;
  phone?: string;
  must_change_password?: boolean;
  created_by?: string;
  active: boolean;
  created_at: string;
};

export type CurrentSession = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  site: string;
  sites?: string[];
  business_id?: string;
  business_name?: string;
  must_change_password?: boolean;
};

const staffStorageKey = "stationsafe_staff_users";
const sessionStorageKey = "stationsafe_current_session";
const authUpdatedEvent = "stationsafe-auth-updated";

export const demoAdmin: StaffUser = {
  id: "demo-admin",
  name: "Product Admin",
  email: "admin@stationsafe.local",
  password: "admin123",
  role: "product_admin",
  site: "All sites",
  sites: ["All sites"],
  business_id: "product-admin",
  business_name: "StationSafe",
  phone: "",
  must_change_password: false,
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
  sites: ["StationSafe Demo Site"],
  business_id: "demo-business",
  business_name: "StationSafe Demo Business",
  phone: "",
  must_change_password: false,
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

function normalizeUser(user: StaffUser): StaffUser {
  const role = user.role === "admin" ? "product_admin" : user.role;
  const site = user.site || user.sites?.[0] || "All sites";

  return {
    ...user,
    role,
    site,
    sites: user.sites?.length ? user.sites : [site],
    business_id:
      user.business_id ||
      (role === "product_admin" ? "product-admin" : user.id.startsWith("demo-") ? "demo-business" : ""),
    business_name:
      user.business_name ||
      (role === "product_admin" ? "StationSafe" : user.id.startsWith("demo-") ? "StationSafe Demo Business" : ""),
    must_change_password: Boolean(user.must_change_password)
  };
}

export function readStaffUsers() {
  if (typeof window === "undefined") {
    return [demoAdmin, demoStaff];
  }

  const storedUsers = parseJson<StaffUser[]>(localStorage.getItem(staffStorageKey), []);
  const merged = [demoAdmin, demoStaff, ...storedUsers].map(normalizeUser);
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
    JSON.stringify(
      users
        .filter((user) => !["demo-admin", "demo-staff"].includes(user.id))
        .map(normalizeUser)
    )
  );
  notifyAuthChanged();
}

function sessionFromUser(user: StaffUser): CurrentSession {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    site: user.site,
    sites: user.sites,
    business_id: user.business_id,
    business_name: user.business_name,
    must_change_password: user.must_change_password
  };
}

export function signInLocal(email: string, password: string) {
  const user = readStaffUsers().find(
    (item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password
  );

  if (!user || !user.active) {
    return { error: "Invalid login or inactive staff access." };
  }

  const session = sessionFromUser(user);

  localStorage.setItem(sessionStorageKey, JSON.stringify(session));
  notifyAuthChanged();
  return { session, mustChangePassword: Boolean(user.must_change_password) };
}

export function signOutLocal() {
  localStorage.removeItem(sessionStorageKey);
  notifyAuthChanged();
}

export function changeLocalPassword(userId: string, nextPassword: string) {
  const users = readStaffUsers();
  const target = users.find((user) => user.id === userId);

  if (!target) {
    return { error: "Account not found." };
  }

  if (nextPassword.trim().length < 6) {
    return { error: "Password needs at least 6 characters." };
  }

  const updatedUser = {
    ...target,
    password: nextPassword.trim(),
    must_change_password: false
  };
  const nextUsers = users.map((user) => (user.id === userId ? updatedUser : user));
  writeStaffUsers(nextUsers);
  localStorage.setItem(sessionStorageKey, JSON.stringify(sessionFromUser(updatedUser)));
  notifyAuthChanged();
  return { session: sessionFromUser(updatedUser) };
}

export function resetLocalPassword(userId: string, temporaryPassword: string) {
  const users = readStaffUsers();

  if (temporaryPassword.trim().length < 6) {
    return { error: "Temporary password needs at least 6 characters." };
  }

  if (!users.some((user) => user.id === userId)) {
    return { error: "Account not found." };
  }

  writeStaffUsers(
    users.map((user) =>
      user.id === userId
        ? { ...user, password: temporaryPassword.trim(), must_change_password: true }
        : user
    )
  );
  return {};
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
