"use client";

import { Building2, UserCircle2 } from "lucide-react";
import { BusinessHelpPanel } from "@/components/business-help-panel";
import { ProductAdminPanel } from "@/components/product-admin-panel";
import { StaffAccessPanel } from "@/components/staff-access-panel";
import { useCurrentSession } from "@/lib/local-auth";
import { useSiteLocations } from "@/lib/site-store";

export function AdminPortal() {
  const session = useCurrentSession();
  const sites = useSiteLocations();

  if (session?.role === "product_admin" || session?.role === "admin") {
    return <ProductAdminPanel />;
  }

  if (session?.role === "business_admin") {
    return (
      <div className="grid gap-6">
        <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2">
            <UserCircle2 className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-950">Business account</h2>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <InfoItem label="Business admin" value={session.name} />
            <InfoItem label="Email" value={session.email} />
            <InfoItem label="Business" value={session.business_name || "-"} />
            <InfoItem label="Main site" value={session.site || "-"} />
          </div>
        </section>

        <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-950">Business sites</h2>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {sites.length ? (
              sites.map((site) => (
                <div key={site.id} className="rounded-md border border-slate-200 p-4">
                  <p className="font-semibold text-slate-950">{site.site_name}</p>
                  <p className="mt-1 text-sm text-slate-600">{site.address || "No address saved"}</p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Created by product admin
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No site has been assigned yet.</p>
            )}
          </div>
        </section>

        <StaffAccessPanel />
        <BusinessHelpPanel />
      </div>
    );
  }

  return (
    <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
      <h2 className="text-base font-semibold text-slate-950">Admin access required</h2>
      <p className="mt-1 text-sm text-slate-600">
        Staff can use the incident and rego tools from the dashboard.
      </p>
    </section>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 font-medium text-slate-950">{value}</p>
    </div>
  );
}
