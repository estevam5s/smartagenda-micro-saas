import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, StatCard, Table } from "@/components/admin/ui";
import { Sparkles, Cpu, Building2 } from "lucide-react";
export default async function AdminIA() {
  const supabase = createAdminClient();
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const { data: usage, count } = await supabase.from("ai_usage").select("feature,model,created_at,tenants(name)", { count: "exact" }).gte("created_at", since).order("created_at", { ascending: false }).limit(50);
  const counts: Record<string, number> = {}; (usage ?? []).forEach((u: any) => { counts[u.feature] = (counts[u.feature] || 0) + 1; });
  return (
    <div><AdminHeader title="Inteligência Artificial" subtitle="Uso da IA nos últimos 30 dias" />
      <div className="space-y-6 p-8">
        <div className="grid gap-4 md:grid-cols-3"><StatCard label="Chamadas (30d)" value={count ?? 0} icon={Sparkles} /><StatCard label="Funcionalidades" value={Object.keys(counts).length} icon={Cpu} /><StatCard label="Empresas usando" value={new Set((usage ?? []).map((u: any) => u.tenants?.name)).size} icon={Building2} /></div>
        <Table head={["Empresa", "Funcionalidade", "Modelo", "Data"]}>{(usage ?? []).slice(0, 20).map((u: any, i) => <tr key={i}><td className="px-4 py-2.5 text-xs text-muted-foreground">{u.tenants?.name || "—"}</td><td className="px-4 py-2.5 capitalize">{u.feature}</td><td className="px-4 py-2.5 text-xs text-muted-foreground">{u.model || "auto"}</td><td className="px-4 py-2.5 text-xs text-muted-foreground">{new Date(u.created_at).toLocaleDateString("pt-BR")}</td></tr>)}</Table>
      </div>
    </div>
  );
}
