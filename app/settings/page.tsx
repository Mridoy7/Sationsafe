import { AppShell } from "@/components/app-shell";
import { SiteSettingsPanel } from "@/components/site-settings-panel";

export default function SettingsPage() {
  return (
    <AppShell
      title="Settings"
      subtitle="Manage staff, roles, store locations, audit logs, and security settings."
    >
      <SiteSettingsPanel />
    </AppShell>
  );
}
