import type { DashboardMetric } from "@/lib/types";
import { cn } from "@/lib/utils";

const borderClasses: Record<DashboardMetric["tone"], string> = {
  neutral: "border-slate-200",
  danger: "border-red-200",
  warning: "border-orange-200",
  success: "border-green-200",
  info: "border-blue-200"
};

export function MetricCard({ metric }: { metric: DashboardMetric }) {
  return (
    <section
      className={cn(
        "rounded-md border bg-white p-4 shadow-soft",
        borderClasses[metric.tone]
      )}
    >
      <p className="text-sm font-medium text-slate-600">{metric.label}</p>
      <p className="mt-3 text-2xl font-semibold text-slate-950">{metric.value}</p>
      <p className="mt-1 text-sm text-slate-500">{metric.helper}</p>
    </section>
  );
}
