import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, StatCard, Panel, Table } from "@/components/admin/ui";
import { brl } from "@/lib/utils";
import { Building2, Users, CalendarCheck, CreditCard, DollarSign, Sparkles, Smartphone, TrendingUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
export default async function AdminDashboard() {
  const supabase = createAdminClient();
  const [{ data: ov }, { data: tenants }, { data: payments }] = await Promise.all([
    supabase.from("admin_overview").select("*").maybeSingle(),
    supabase.from("tenants").select("name,plan,created_at").order("created_at", { ascending: false }).limit(6),
    supabase.from("saas_payments").select("amount,status,created_at").order("created_at", { ascending: false }).limit(6),
  ]);
  const o = ov ?? {};
  return (
    <div>
      <AdminHeader title="Dashboard" subtitle="Visão geral da plataforma" />
      <div className="space-y-6 p-8">
        <div className="grid gap-4 md:grid-cols-4">
          <StatCard label="Empresas" value={o.total_tenants ?? 0} icon={Building2} trend={`+${o.new_tenants_7d ?? 0}`} hint="nos últimos 7 dias" />
          <StatCard label="Receita bruta" value={brl(o.gross_revenue ?? 0)} icon={DollarSign} />
          <StatCard label="Assinaturas ativas" value={o.active_subscriptions ?? 0} icon={CreditCard} hint={`${o.trialing ?? 0} em trial`} />
          <StatCard label="Ações de IA (30d)" value={o.ai_calls_30d ?? 0} icon={Sparkles} />
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          <StatCard label="Usuários" value={o.total_users ?? 0} icon={Users} />
          <StatCard label="Agendamentos" value={o.total_appointments ?? 0} icon={CalendarCheck} />
          <StatCard label="Conversão trial→pago" value={`${o.active_subscriptions && o.trialing ? Math.round((o.active_subscriptions / (o.active_subscriptions + o.trialing)) * 100) : 0}%`} icon={TrendingUp} />
          <StatCard label="Apps liberados" value={o.active_subscriptions ?? 0} icon={Smartphone} hint="Professional+" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Novas empresas"><Table head={["Empresa", "Plano", "Quando"]}>{(tenants ?? []).map((t: any, i) => <tr key={i}><td className="px-4 py-2.5 font-medium">{t.name}</td><td className="px-4 py-2.5 capitalize">{t.plan}</td><td className="px-4 py-2.5 text-xs text-muted-foreground">{formatDistanceToNow(new Date(t.created_at), { addSuffix: true, locale: ptBR })}</td></tr>)}</Table></Panel>
          <Panel title="Pagamentos recentes"><Table head={["Valor", "Status", "Quando"]}>{(payments ?? []).length === 0 && <tr><td colSpan={3} className="px-4 py-6 text-center text-muted-foreground">Nenhum pagamento ainda</td></tr>}{(payments ?? []).map((p: any, i) => <tr key={i}><td className="px-4 py-2.5 font-medium">{brl(p.amount)}</td><td className="px-4 py-2.5"><span className="rounded-full bg-secondary/15 px-2 py-0.5 text-xs text-secondary">{p.status}</span></td><td className="px-4 py-2.5 text-xs text-muted-foreground">{formatDistanceToNow(new Date(p.created_at), { addSuffix: true, locale: ptBR })}</td></tr>)}</Table></Panel>
        </div>
      </div>
    </div>
  );
}
