import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { DashboardActivity } from "@/components/dashboard-activity";
import { DashboardRegoCheck } from "@/components/dashboard-rego-check";

export default function DashboardPage() {
  return (
    <AppShell
      title="Dashboard"
      subtitle="Daily incident activity, loss exposure, watchlist risk, and police reporting."
      action={
        <Link
          href="/incidents/new"
          className="focus-ring inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Add incident
        </Link>
      }
    >
      <DashboardRegoCheck />
      <DashboardActivity />
    </AppShell>
  );
}
