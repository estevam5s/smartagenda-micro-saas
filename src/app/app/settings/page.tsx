import { requireTenant } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { SettingsForm } from "@/components/app/settings-form";
export const metadata = { title: "Configurações" };
export default async function SettingsPage() {
  const { profile, tenant, role } = await requireTenant();
  return (
    <div>
      <PageHeader title="Configurações" subtitle="Perfil e dados do negócio" />
      <div className="p-6"><SettingsForm profile={profile} tenant={tenant} role={role} /></div>
    </div>
  );
}
