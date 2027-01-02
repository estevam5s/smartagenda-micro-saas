import { requireTenant } from "@/lib/data/context";
import { ClientsManager } from "@/components/app/clients-manager";

export const metadata = { title: "Clientes" };

export default async function ClientesPage() {
  const { tenant, supabase } = await requireTenant();
  const { data: clients } = await supabase.from("clients").select("id,name,phone,email,is_vip,loyalty_points,total_spent,notes").eq("tenant_id", tenant.id).order("name");
  return <ClientsManager clients={clients ?? []} />;
}
