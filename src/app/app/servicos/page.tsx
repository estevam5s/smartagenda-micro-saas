import { requireTenant } from "@/lib/data/context";
import { ServicesManager } from "@/components/app/services-manager";
export const metadata = { title: "Serviços" };
export default async function ServicosPage() {
  const { tenant, supabase } = await requireTenant();
  const { data: services } = await supabase.from("services").select("id,name,price,duration_minutes,category,is_active").eq("tenant_id", tenant.id).order("name");
  return <ServicesManager services={services ?? []} />;
}
