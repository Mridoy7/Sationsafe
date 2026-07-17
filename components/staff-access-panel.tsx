"use client";

import { useState } from "react";
import { KeyRound, Plus, Trash2, Users } from "lucide-react";
import { FormField } from "@/components/form-field";
import { useSiteLocations } from "@/lib/site-store";
import type { StaffUser, UserRole } from "@/lib/local-auth";
import { resetLocalPassword, useCurrentSession, useStaffUsers, writeStaffUsers } from "@/lib/local-auth";

const inputClass = "focus-ring w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

type StaffDraft = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  site: string;
};

const emptyDraft: StaffDraft = {
  name: "",
  email: "",
  password: "",
  role: "staff",
  site: ""
};

export function StaffAccessPanel() {
  const session = useCurrentSession();
  const users = useStaffUsers();
  const sites = useSiteLocations();
  const [draft, setDraft] = useState<StaffDraft>(emptyDraft);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const canManageStaff = session?.role === "business_admin";
  const managedUsers = users.filter(
    (user) =>
      user.business_id === session?.business_id &&
      ["staff", "manager"].includes(user.role) &&
      user.id !== session?.id
  );

  function updateDraft(key: keyof StaffDraft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function addStaff(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const email = draft.email.trim().toLowerCase();

    if (!session || !canManageStaff) {
      setError("Only the business admin can create staff for this business.");
      return;
    }

    if (!draft.name.trim() || !email || !draft.password.trim()) {
      setError("Name, email, and password are required.");
      return;
    }

    if (users.some((user) => user.email.toLowerCase() === email)) {
      setError("This email already has access.");
      return;
    }

    const nextUser: StaffUser = {
      id: `staff-${Date.now()}`,
      name: draft.name.trim(),
      email,
      password: draft.password,
      role: draft.role,
      site: draft.site || sites[0]?.site_name || session.site,
      sites: draft.site ? [draft.site] : sites.map((site) => site.site_name),
      business_id: session.business_id,
      business_name: session.business_name,
      phone: "",
      must_change_password: true,
      created_by: session.id,
      active: true,
      created_at: new Date().toISOString()
    };

    writeStaffUsers([nextUser, ...users]);
    setDraft(emptyDraft);
  }

  function deleteStaff(userId: string) {
    const target = users.find((user) => user.id === userId);
    if (!canManageStaff || target?.business_id !== session?.business_id) {
      return;
    }

    writeStaffUsers(users.filter((user) => user.id !== userId));
  }

  function resetStaffPassword(user: StaffUser) {
    setError("");
    setNotice("");
    const temporaryPassword = window.prompt(`New temporary password for ${user.name}`);

    if (!temporaryPassword) {
      return;
    }

    const result = resetLocalPassword(user.id, temporaryPassword);
    if (result.error) {
      setError(result.error);
      return;
    }

    setNotice(`${user.name} now needs to log in with the temporary password and change it.`);
  }

  if (!canManageStaff) {
    return (
      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-950">Business team access</h2>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Business admins create managers and staff from this panel after logging in.
        </p>
      </section>
    );
  }

  return (
    <div className="grid gap-6">
      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-950">Staff access</h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Create managers and staff for {session.business_name || "your business"}. New users must
          change their temporary password on first login.
        </p>

        <form onSubmit={addStaff} className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <FormField label="Staff name">
            <input
              value={draft.name}
              onChange={(event) => updateDraft("name", event.target.value)}
              className={inputClass}
              placeholder="Staff name"
            />
          </FormField>
          <FormField label="Email">
            <input
              type="email"
              value={draft.email}
              onChange={(event) => updateDraft("email", event.target.value)}
              className={inputClass}
              placeholder="staff@site.com"
            />
          </FormField>
          <FormField label="Password">
            <input
              type="text"
              value={draft.password}
              onChange={(event) => updateDraft("password", event.target.value)}
              className={inputClass}
              placeholder="Temporary password"
            />
          </FormField>
          <FormField label="Role">
            <select
              value={draft.role}
              onChange={(event) => updateDraft("role", event.target.value as UserRole)}
              className={inputClass}
            >
              <option value="staff">Staff</option>
              <option value="manager">Manager</option>
            </select>
          </FormField>
          <FormField label="Site">
            <select
              value={draft.site}
              onChange={(event) => updateDraft("site", event.target.value)}
              className={inputClass}
            >
              <option value="">All business sites</option>
              {sites.map((site) => (
                <option key={site.id} value={site.site_name}>
                  {site.site_name}
                </option>
              ))}
            </select>
          </FormField>
          {error ? (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 md:col-span-2 xl:col-span-5">
              {error}
            </p>
          ) : null}
          {notice ? (
            <p className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700 md:col-span-2 xl:col-span-5">
              {notice}
            </p>
          ) : null}
          <div className="md:col-span-2 xl:col-span-5">
            <button
              type="submit"
              className="focus-ring inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create team login
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="text-base font-semibold text-slate-950">Current access</h2>
        <div className="mt-4 overflow-x-auto rounded-md border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Site</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {managedUsers.map((user) => (
                <tr key={user.id}>
                  <td className="px-4 py-3 font-medium text-slate-950">{user.name}</td>
                  <td className="px-4 py-3 text-slate-600">{user.email}</td>
                  <td className="px-4 py-3 capitalize text-slate-600">{user.role.replace("_", " ")}</td>
                  <td className="px-4 py-3 text-slate-600">{user.site || "All sites"}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {user.must_change_password ? "Temp password" : user.active ? "Active" : "Inactive"}
                  </td>
                  <td className="px-4 py-3">
                    {user.id.startsWith("demo-") ? (
                      <span className="text-xs text-slate-500">Demo</span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => resetStaffPassword(user)}
                          className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50"
                          aria-label={`Reset ${user.name} password`}
                        >
                          <KeyRound className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteStaff(user.id)}
                          className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50"
                          aria-label={`Delete ${user.name}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
