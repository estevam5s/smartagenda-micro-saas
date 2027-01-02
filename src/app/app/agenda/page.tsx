import { requireTenant } from "@/lib/data/context";
import { AgendaView } from "@/components/app/agenda-view";

export const metadata = { title: "Agenda" };

export default async function AgendaPage({ searchParams }: { searchParams: { date?: string } }) {
  const { tenant, supabase } = await requireTenant();
  const day = searchParams.date ? new Date(searchParams.date + "T00:00:00") : new Date();
  const start = new Date(day); start.setHours(0, 0, 0, 0);
  const end = new Date(day); end.setHours(23, 59, 59, 999);

  const [{ data: appts }, { data: clients }, { data: services }, { data: barbers }] = await Promise.all([
    supabase.from("appointments").select("id,scheduled_at,duration_minutes,status,notes,clients(name),services(name),barbers(id,users(full_name))").eq("tenant_id", tenant.id).gte("scheduled_at", start.toISOString()).lte("scheduled_at", end.toISOString()).order("scheduled_at"),
    supabase.from("clients").select("id,name").eq("tenant_id", tenant.id).order("name"),
    supabase.from("services").select("id,name,duration_minutes,price").eq("tenant_id", tenant.id).eq("is_active", true).order("name"),
    supabase.from("barbers").select("id,users(full_name)").eq("tenant_id", tenant.id).eq("is_active", true),
  ]);

  return (
    <AgendaView
      date={day.toISOString().slice(0, 10)}
      appointments={(appts as any) ?? []}
      clients={clients ?? []}
      services={(services as any) ?? []}
      barbers={(barbers as any) ?? []}
    />
  );
}
