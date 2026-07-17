import { AdminPortal } from "@/components/admin-portal";
import { AppShell } from "@/components/app-shell";

export default function AdminPage() {
  return (
    <AppShell title="Admin panel" subtitle="Manage product accounts, business teams, and help requests.">
      <AdminPortal />
    </AppShell>
  );
}
