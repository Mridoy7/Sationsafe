import { cn } from "@/lib/utils";

const toneClasses = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  danger: "bg-red-50 text-red-700 ring-red-200",
  warning: "bg-orange-50 text-orange-700 ring-orange-200",
  success: "bg-green-50 text-green-700 ring-green-200",
  info: "bg-blue-50 text-blue-700 ring-blue-200"
};

type BadgeProps = {
  children: React.ReactNode;
  tone?: keyof typeof toneClasses;
};

export function Badge({ children, tone = "neutral" }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset",
        toneClasses[tone]
      )}
    >
      {children}
    </span>
  );
}
