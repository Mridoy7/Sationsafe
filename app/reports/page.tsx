import { AppShell } from "@/components/app-shell";
import { ReportFilterPanel } from "@/components/report-filter-panel";

export default function ReportsPage() {
  return (
    <AppShell title="Reports" subtitle="Filter report results in-app before exporting PDF, Excel, or CSV.">
      <ReportFilterPanel />
    </AppShell>
  );
}
