import { requireTenant } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { brl } from "@/lib/utils";
import { RevenueChart } from "@/components/app/revenue-chart";
import { DollarSign, CalendarCheck, Receipt, TrendingUp } from "lucide-react";
export const metadata = { title: "Relatórios & BI" };
export default async function RelatoriosPage() {
  const { tenant, supabase } = await requireTenant();
  const since = new Date(Date.now() - 14 * 864e5);
  const [{ data: sales }, { data: appts }] = await Promise.all([
    supabase.from("sales").select("total,sale_date").eq("tenant_id", tenant.id).gte("sale_date", since.toISOString()),
    supabase.from("appointments").select("id,status,scheduled_at").eq("tenant_id", tenant.id).gte("scheduled_at", since.toISOString()),
  ]);
  const salesList = sales ?? [];
  const revenue = salesList.reduce((s: number, x: any) => s + Number(x.total), 0);
  const apptList = appts ?? [];
  const cancelled = apptList.filter((a: any) => a.status === "cancelled" || a.status === "no_show").length;
  const days: { label: string; value: number }[] = [];
  for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5); const k = d.toISOString().slice(0, 10);
    days.push({ label: d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), value: salesList.filter((s: any) => s.sale_date.slice(0, 10) === k).reduce((a: number, s: any) => a + Number(s.total), 0) }); }
  const stats = [{ label: "Faturamento (14d)", value: brl(revenue), icon: DollarSign }, { label: "Agendamentos", value: apptList.length, icon: CalendarCheck }, { label: "Ticket médio", value: brl(salesList.length ? revenue / salesList.length : 0), icon: Receipt }, { label: "Cancelamentos", value: cancelled, icon: TrendingUp }];
  return (
    <div>
      <PageHeader title="Relatórios & BI" subtitle="Desempenho dos últimos 14 dias" />
      <div className="space-y-6 p-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{stats.map((s) => <div key={s.label} className="rounded-xl border border-border bg-card p-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><s.icon className="h-4 w-4" /></span><p className="mt-3 font-display text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>)}</div>
        <div className="rounded-xl border border-border bg-card p-5"><p className="mb-4 font-semibold">Faturamento por dia</p><RevenueChart data={days} /></div>
      </div>
    </div>
  );
}
