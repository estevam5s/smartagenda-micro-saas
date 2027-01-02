import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, StatCard, Panel } from "@/components/admin/ui";
import { Building2, CalendarCheck, Users, TrendingUp } from "lucide-react";
export default async function AdminAnalytics() {
  const supabase = createAdminClient();
  const since = new Date(Date.now() - 14 * 864e5);
  const [{ data: tenants }, { data: appts }] = await Promise.all([
    supabase.from("tenants").select("created_at").gte("created_at", since.toISOString()),
    supabase.from("appointments").select("scheduled_at").gte("scheduled_at", since.toISOString()),
  ]);
  const days: { label: string; t: number; a: number }[] = [];
  for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5); const k = d.toISOString().slice(0, 10);
    days.push({ label: d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), t: (tenants ?? []).filter((x: any) => x.created_at.slice(0, 10) === k).length, a: (appts ?? []).filter((x: any) => x.scheduled_at.slice(0, 10) === k).length }); }
  const maxT = Math.max(1, ...days.map((d) => d.t)); const maxA = Math.max(1, ...days.map((d) => d.a));
  return (
    <div><AdminHeader title="Analytics" subtitle="Crescimento e engajamento" />
      <div className="space-y-6 p-8">
        <div className="grid gap-4 md:grid-cols-4"><StatCard label="Novas empresas (14d)" value={tenants?.length ?? 0} icon={Building2} /><StatCard label="Agendamentos (14d)" value={appts?.length ?? 0} icon={CalendarCheck} /><StatCard label="Agend./empresa" value={tenants?.length ? ((appts?.length ?? 0) / tenants.length).toFixed(1) : "0"} icon={TrendingUp} /><StatCard label="Ativação" value="—" icon={Users} /></div>
        <Panel title="Novas empresas por dia"><div className="flex h-40 items-end gap-1.5">{days.map((d, i) => <div key={i} className="flex flex-1 flex-col items-center gap-1"><div className="w-full rounded-t bg-primary" style={{ height: `${(d.t / maxT) * 100}%`, minHeight: d.t ? 4 : 0 }} /><span className="text-[9px] text-muted-foreground">{d.label}</span></div>)}</div></Panel>
        <Panel title="Agendamentos por dia"><div className="flex h-40 items-end gap-1.5">{days.map((d, i) => <div key={i} className="flex flex-1 flex-col items-center gap-1"><div className="w-full rounded-t bg-secondary" style={{ height: `${(d.a / maxA) * 100}%`, minHeight: d.a ? 4 : 0 }} /><span className="text-[9px] text-muted-foreground">{d.label}</span></div>)}</div></Panel>
      </div>
    </div>
  );
}
