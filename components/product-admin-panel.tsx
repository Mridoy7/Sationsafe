"use client";

import { useMemo, useState } from "react";
import { Building2, CheckCircle2, KeyRound, LifeBuoy, Plus, UserCog } from "lucide-react";
import { FormField } from "@/components/form-field";
import type { HelpRequest } from "@/lib/help-requests";
import { useHelpRequests, writeHelpRequests } from "@/lib/help-requests";
import type { StaffUser } from "@/lib/local-auth";
import { resetLocalPassword, useCurrentSession, useStaffUsers, writeStaffUsers } from "@/lib/local-auth";
import type { SiteLocation } from "@/lib/site-store";
import { useSiteLocations, writeSites } from "@/lib/site-store";

const inputClass = "focus-ring w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

type BusinessDraft = {
  adminName: string;
  businessName: string;
  email: string;
  phone: string;
  siteName: string;
  siteAddress: string;
  temporaryPassword: string;
};

const emptyDraft: BusinessDraft = {
  adminName: "",
  businessName: "",
  email: "",
  phone: "",
  siteName: "",
  siteAddress: "",
  temporaryPassword: ""
};

export function ProductAdminPanel() {
  const session = useCurrentSession();
  const users = useStaffUsers();
  const sites = useSiteLocations();
  const helpRequests = useHelpRequests();
  const [draft, setDraft] = useState<BusinessDraft>(emptyDraft);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const businessAdmins = useMemo(
    () => users.filter((user) => user.role === "business_admin"),
    [users]
  );

  function updateDraft(key: keyof BusinessDraft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function createBusinessAdmin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    const email = draft.email.trim().toLowerCase();

    if (!session || (session.role !== "product_admin" && session.role !== "admin")) {
      setError("Only the product admin can create business admin accounts.");
      return;
    }

    if (
      !draft.adminName.trim() ||
      !draft.businessName.trim() ||
      !email ||
      !draft.siteName.trim() ||
      draft.temporaryPassword.trim().length < 6
    ) {
      setError("Business admin name, business name, email, site name, and 6+ character temp password are required.");
      return;
    }

    if (users.some((user) => user.email.toLowerCase() === email)) {
      setError("This email already has an account.");
      return;
    }

    const businessId = `business-${Date.now()}`;
    const siteName = draft.siteName.trim();
    const now = new Date().toISOString();
    const nextUser: StaffUser = {
      id: `business-admin-${Date.now()}`,
      name: draft.adminName.trim(),
      email,
      password: draft.temporaryPassword.trim(),
      role: "business_admin",
      site: siteName,
      sites: [siteName],
      business_id: businessId,
      business_name: draft.businessName.trim(),
      phone: draft.phone.trim(),
      must_change_password: true,
      created_by: session.id,
      active: true,
      created_at: now
    };
    const nextSite: SiteLocation = {
      id: `site-${Date.now()}`,
      site_name: siteName,
      address: draft.siteAddress.trim(),
      manager_name: draft.adminName.trim(),
      contact_number: draft.phone.trim(),
      business_id: businessId,
      business_name: draft.businessName.trim(),
      created_by: session.id,
      created_at: now
    };

    writeStaffUsers([nextUser, ...users]);
    writeSites([nextSite, ...sites]);
    setDraft(emptyDraft);
    setNotice(`${nextUser.name} can now log in with ${nextUser.email} and the temporary password.`);
  }

  function resetBusinessPassword(user: StaffUser) {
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

    setNotice(`${user.name} must use the new temporary password and change it after login.`);
  }

  function markHelpRequest(request: HelpRequest, status: HelpRequest["status"]) {
    writeHelpRequests(
      helpRequests.map((item) =>
        item.id === request.id
          ? {
              ...item,
              status,
              resolved_at: status === "Resolved" ? new Date().toISOString() : undefined
            }
          : item
      )
    );
  }

  if (!session || (session.role !== "product_admin" && session.role !== "admin")) {
    return null;
  }

  return (
    <div className="grid gap-6">
      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-950">Create business admin</h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Create the customer account, first site, and temporary password you will give to the
          business owner.
        </p>

        <form onSubmit={createBusinessAdmin} className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <FormField label="Business admin name">
            <input
              value={draft.adminName}
              onChange={(event) => updateDraft("adminName", event.target.value)}
              className={inputClass}
              placeholder="Owner or business admin"
            />
          </FormField>
          <FormField label="Business name">
            <input
              value={draft.businessName}
              onChange={(event) => updateDraft("businessName", event.target.value)}
              className={inputClass}
              placeholder="Customer business"
            />
          </FormField>
          <FormField label="Email">
            <input
              type="email"
              value={draft.email}
              onChange={(event) => updateDraft("email", event.target.value)}
              className={inputClass}
              placeholder="owner@business.com"
            />
          </FormField>
          <FormField label="Phone">
            <input
              value={draft.phone}
              onChange={(event) => updateDraft("phone", event.target.value)}
              className={inputClass}
              placeholder="Phone number"
            />
          </FormField>
          <FormField label="Site name">
            <input
              value={draft.siteName}
              onChange={(event) => updateDraft("siteName", event.target.value)}
              className={inputClass}
              placeholder="Main petrol station"
            />
          </FormField>
          <FormField label="Site address">
            <input
              value={draft.siteAddress}
              onChange={(event) => updateDraft("siteAddress", event.target.value)}
              className={inputClass}
              placeholder="Street, suburb, state"
            />
          </FormField>
          <FormField label="Temporary password">
            <input
              type="text"
              value={draft.temporaryPassword}
              onChange={(event) => updateDraft("temporaryPassword", event.target.value)}
              className={inputClass}
              placeholder="Give this to business admin"
            />
          </FormField>
          <div className="flex items-end">
            <button
              type="submit"
              className="focus-ring inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create account
            </button>
          </div>
          {error ? (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 md:col-span-2 xl:col-span-4">
              {error}
            </p>
          ) : null}
          {notice ? (
            <p className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700 md:col-span-2 xl:col-span-4">
              {notice}
            </p>
          ) : null}
        </form>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex items-center gap-2">
          <UserCog className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-950">Business admin accounts</h2>
        </div>
        <div className="mt-4 overflow-x-auto rounded-md border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Admin</th>
                <th className="px-4 py-3 font-semibold">Business</th>
                <th className="px-4 py-3 font-semibold">Contact</th>
                <th className="px-4 py-3 font-semibold">Site</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {businessAdmins.length ? (
                businessAdmins.map((user) => (
                  <tr key={user.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-950">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{user.business_name || "-"}</td>
                    <td className="px-4 py-3 text-slate-600">{user.phone || "-"}</td>
                    <td className="px-4 py-3 text-slate-600">{user.site || "-"}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {user.must_change_password ? "Temp password" : "Active"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => resetBusinessPassword(user)}
                        className="focus-ring inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                        Reset
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="px-4 py-6 text-sm text-slate-500" colSpan={6}>
                    No business admins created yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex items-center gap-2">
          <LifeBuoy className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-950">Business help requests</h2>
        </div>
        <div className="mt-4 grid gap-3">
          {helpRequests.length ? (
            helpRequests.map((request) => (
              <article key={request.id} className="rounded-md border border-slate-200 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-950">{request.subject}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {request.business_name} - {request.requester_name} ({request.requester_email})
                    </p>
                  </div>
                  <span className="rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600">
                    {request.status}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-700">{request.message}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => markHelpRequest(request, "Resolved")}
                    className="focus-ring inline-flex items-center gap-2 rounded-md border border-green-200 px-3 py-2 text-sm font-semibold text-green-700 hover:bg-green-50"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Mark resolved
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
              No help requests yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
