import { AppShell } from "@/components/app-shell";
import { InternalRegoCheck } from "@/components/internal-rego-check";

type RegoCheckPageProps = {
  searchParams: Promise<{
    rego?: string;
    state?: string;
  }>;
};

export default async function RegoCheckPage({ searchParams }: RegoCheckPageProps) {
  const params = await searchParams;

  return (
    <AppShell
      title="Check Rego"
      subtitle="Check the official state rego site and StationSafe vehicle history in one internal workspace."
    >
      <InternalRegoCheck initialRego={params.rego} initialState={params.state} />
    </AppShell>
  );
}
