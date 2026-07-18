import Link from "next/link";
import { ListChecks, UserRoundSearch } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { VehicleList } from "@/components/vehicle-list";

export default function VehiclesPage() {
  return (
    <AppShell
      title="Vehicle List"
      subtitle="All saved vehicle regos with quick rego check and incident actions."
      action={
        <div className="flex flex-wrap gap-2">
          <Link
            href="/offenders"
            className="focus-ring inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <UserRoundSearch className="h-4 w-4" aria-hidden="true" />
            Offenders
          </Link>
          <Link
            href="/vehicles/watchlist"
            className="focus-ring inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <ListChecks className="h-4 w-4" aria-hidden="true" />
            Watchlist
          </Link>
        </div>
      }
    >
      <VehicleList />
    </AppShell>
  );
}
