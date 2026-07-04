import { AppShell } from "@/components/app-shell";
import { SiteSettingsPanel } from "@/components/site-settings-panel";
import { StaffAccessPanel } from "@/components/staff-access-panel";

export default function AdminPage() {
  return (
    <AppShell title="Admin panel" subtitle="Create staff logins, roles, and site locations.">
      <div className="grid gap-6">
        <StaffAccessPanel />
        <SiteSettingsPanel />
      </div>
    </AppShell>
  );
}
