import { requireAdmin } from "@/lib/data/context";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { TwoFactorGate } from "@/components/admin/two-factor-gate";
export const metadata = { title: "Admin" };
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireAdmin();
  return (
    <TwoFactorGate email={profile?.email ?? ""}>
      <div className="flex h-screen overflow-hidden bg-background">
        <AdminSidebar profile={profile} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </TwoFactorGate>
  );
}
