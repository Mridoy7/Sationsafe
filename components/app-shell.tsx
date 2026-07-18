"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Car,
  FileText,
  LayoutDashboard,
  LogOut,
  ListChecks,
  PlusCircle,
  Search,
  Settings,
  ShieldAlert,
  UserRoundSearch,
  UserCircle2
} from "lucide-react";
import { signOutLocal, useCurrentSession } from "@/lib/local-auth";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["business_admin", "staff", "manager"] },
  { href: "/rego-check", label: "Check Rego", icon: Search, roles: ["business_admin", "staff", "manager"] },
  { href: "/incidents/new", label: "Add Incident", icon: PlusCircle, roles: ["business_admin", "staff", "manager"] },
  { href: "/incidents", label: "Incidents", icon: ShieldAlert, roles: ["business_admin", "staff", "manager"] },
  { href: "/vehicles", label: "Vehicle List", icon: Car, roles: ["business_admin", "staff", "manager"] },
  { href: "/vehicles/watchlist", label: "Watchlist", icon: ListChecks, roles: ["business_admin", "staff", "manager"] },
  { href: "/offenders", label: "Offenders", icon: UserRoundSearch, roles: ["business_admin", "staff", "manager"] },
  { href: "/reports", label: "Reports", icon: BarChart3, roles: ["business_admin", "staff", "manager"] },
  {
    href: "/admin",
    label: "Admin Panel",
    icon: Settings,
    roles: ["product_admin", "business_admin", "admin"]
  },
  { href: "/settings", label: "Settings", icon: Settings, roles: ["product_admin", "admin"] }
];

type AppShellProps = {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
};

export function AppShell({ children, title, subtitle, action }: AppShellProps) {
  const router = useRouter();
  const session = useCurrentSession();
  const homeHref =
    session?.role === "product_admin" || session?.role === "admin"
      ? "/admin"
      : "/dashboard";
  const visibleNavItems = navItems.filter((item) => !session || item.roles.includes(session.role));

  useEffect(() => {
    if (session?.must_change_password) {
      router.push("/account/password");
    }
  }, [router, session?.must_change_password]);

  function handleLogout() {
    signOutLocal();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <aside className="bg-navy-900 text-white lg:fixed lg:inset-y-0 lg:left-0 lg:w-72">
        <div className="flex h-full flex-col px-5 py-6">
          <Link href={homeHref} className="mb-8 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-md bg-blue-600">
              <FileText className="h-6 w-6" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xl font-semibold">StationSafe</span>
              <span className="block text-xs uppercase tracking-[0.18em] text-slate-400">
                Loss prevention
              </span>
            </span>
          </Link>

          <nav className="grid gap-1">
            {visibleNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="focus-ring flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto grid gap-3">
            <div className="rounded-md border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/10 text-white">
                  <UserCircle2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                    Login profile
                  </p>
                  <p className="mt-2 truncate font-semibold text-white">
                    {session ? session.name : "Not logged in"}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-300">
                    {session ? session.email : "No account selected"}
                  </p>
                  <p className="mt-2 capitalize">
                    {session
                      ? `${session.role.replace("_", " ")} access - ${
                          session.business_name || session.site
                        }`
                      : "Use Login to start."}
                  </p>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="focus-ring flex items-center gap-3 rounded-md border border-white/10 px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 lg:pl-72">
        <header className="border-b border-slate-200 bg-white">
          <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <div>
              <h1 className="text-2xl font-semibold text-slate-950">{title}</h1>
              {subtitle ? <p className="mt-1 text-sm text-slate-600">{subtitle}</p> : null}
            </div>
            {action ? <div className="shrink-0">{action}</div> : null}
          </div>
        </header>
        <div className={cn("px-5 py-6 lg:px-8")}>{children}</div>
      </main>
    </div>
  );
}
