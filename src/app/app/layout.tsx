import { requireTenant } from "@/lib/data/context";
import { Sidebar } from "@/components/app/sidebar";
import { TrialBanner } from "@/components/app/trial-banner";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireTenant();
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar profile={ctx.profile} tenant={ctx.tenant} role={ctx.role} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TrialBanner tenant={ctx.tenant} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
