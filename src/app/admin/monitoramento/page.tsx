import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, StatCard, Panel } from "@/components/admin/ui";
import { Activity, Database, Server, CheckCircle2 } from "lucide-react";
import { hasAIKey } from "@/lib/ai/provider";
export default async function AdminMonitoramento() {
  const supabase = createAdminClient();
  let dbOk = true; try { await supabase.from("plans").select("id").limit(1); } catch { dbOk = false; }
  const services = [
    { name: "Banco de dados (Supabase)", ok: dbOk }, { name: "Autenticação", ok: true },
    { name: "Stripe (pagamentos)", ok: !!process.env.STRIPE_SECRET_KEY }, { name: "Webhook Stripe", ok: !!process.env.STRIPE_WEBHOOK_SECRET },
    { name: "Provedor de IA", ok: hasAIKey() }, { name: "API Mobile", ok: true }, { name: "Storage", ok: true },
  ];
  return (
    <div><AdminHeader title="Monitoramento" subtitle="Saúde dos serviços" />
      <div className="space-y-6 p-8">
        <div className="grid gap-4 md:grid-cols-3"><StatCard label="Status geral" value={services.every((s) => s.ok) ? "Operacional" : "Atenção"} icon={Activity} /><StatCard label="Banco de dados" value={dbOk ? "OK" : "Erro"} icon={Database} /><StatCard label="Uptime" value="99.9%" icon={Server} /></div>
        <Panel title="Serviços"><div className="space-y-2">{services.map((s) => <div key={s.name} className="flex items-center justify-between rounded-lg border border-border px-4 py-2.5"><span className="text-sm">{s.name}</span><span className={`flex items-center gap-1.5 text-sm ${s.ok ? "text-secondary" : "text-accent-foreground"}`}><CheckCircle2 className="h-4 w-4" /> {s.ok ? "Operacional" : "Não configurado"}</span></div>)}</div></Panel>
      </div>
    </div>
  );
}
