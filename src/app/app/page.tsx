import Link from "next/link";
import { requireTenant } from "@/lib/data/context";
import { brl } from "@/lib/utils";
import { APPOINTMENT_STATUS } from "@/lib/constants";
import { CalendarCheck, DollarSign, Users, Receipt, Scissors, Sparkles, ArrowRight, Clock } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export const metadata = { title: "Visão geral" };

export default async function AppHome() {
  const { tenant, profile, supabase } = await requireTenant();
  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(); endOfDay.setHours(23, 59, 59, 999);

  const [{ data: todaySales }, { data: todayAppts }, { count: clientCount }, { count: serviceCount }] = await Promise.all([
    supabase.from("sales").select("total").eq("tenant_id", tenant.id).gte("sale_date", startOfDay.toISOString()),
    supabase.from("appointments").select("id,scheduled_at,status,clients(name),services(name),barbers(id)").eq("tenant_id", tenant.id).gte("scheduled_at", startOfDay.toISOString()).lte("scheduled_at", endOfDay.toISOString()).order("scheduled_at"),
    supabase.from("clients").select("*", { count: "exact", head: true }).eq("tenant_id", tenant.id),
    supabase.from("services").select("*", { count: "exact", head: true }).eq("tenant_id", tenant.id).eq("is_active", true),
  ]);

  const revenue = (todaySales ?? []).reduce((s: number, x: any) => s + Number(x.total), 0);
  const appts = todayAppts ?? [];
  const ticket = todaySales?.length ? revenue / todaySales.length : 0;
  const firstName = (profile?.full_name || "").split(" ")[0] || "por aqui";
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  const stats = [
    { label: "Faturamento (hoje)", value: brl(revenue), icon: DollarSign },
    { label: "Agendamentos (hoje)", value: appts.length, icon: CalendarCheck },
    { label: "Ticket médio", value: brl(ticket), icon: Receipt },
    { label: "Clientes", value: clientCount ?? 0, icon: Users },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })} · {tenant.name}</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{greet}, {firstName} 👋</h1>
        </div>
        <Link href="/app/agenda" className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-dark active:scale-[0.97]"><CalendarCheck className="h-4 w-4" /> Ver agenda</Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><s.icon className="h-4 w-4" /></span>
            <p className="mt-3 font-display text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center gap-2"><Clock className="h-4 w-4 text-muted-foreground" /><h2 className="font-display text-lg font-semibold">Próximos atendimentos</h2></div>
          {appts.length > 0 ? (
            <div className="space-y-2">
              {appts.map((a: any) => {
                const st = APPOINTMENT_STATUS.find((s) => s.id === a.status)!;
                return (
                  <div key={a.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3.5">
                    <span className="font-mono text-sm font-semibold text-muted-foreground">{format(new Date(a.scheduled_at), "HH:mm", { locale: ptBR })}</span>
                    <span className="h-8 w-1 rounded-full" style={{ background: st.color }} />
                    <div className="flex-1"><p className="text-sm font-semibold">{a.clients?.name || "Cliente"}</p><p className="text-xs text-muted-foreground">{a.services?.name}</p></div>
                    <span className="rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: `${st.color}1a`, color: st.color }}>{st.label}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-12 text-center"><CalendarCheck className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-semibold">Nenhum agendamento para hoje</p><Link href="/app/agenda" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">Abrir agenda →</Link></div>
          )}
        </div>
        <div className="space-y-3">
          <Link href="/app/assistente" className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 transition hover:shadow-card">
            <span className="grid h-11 w-11 place-items-center rounded-lg brand-gradient text-white"><Sparkles className="h-5 w-5" /></span>
            <div><p className="font-semibold">Assistente IA</p><p className="text-xs text-muted-foreground">Insights e previsões</p></div>
          </Link>
          <Link href="/app/servicos" className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition hover:shadow-card">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-muted text-primary"><Scissors className="h-5 w-5" /></span>
            <div><p className="font-semibold">Serviços</p><p className="text-xs text-muted-foreground">{serviceCount ?? 0} ativos</p></div>
          </Link>
        </div>
      </div>
    </div>
  );
}
