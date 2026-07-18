import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { RepeatedOffendersList } from "@/components/repeated-offenders-list";

export default function OffendersPage() {
  return (
    <AppShell
      title="Repeated offenders"
      subtitle="Person history with face photos, descriptions, sites, and linked report history."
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
      <RepeatedOffendersList />
    </AppShell>
  );
}
