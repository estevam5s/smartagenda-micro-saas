import { AdminHeader, StatCard, Panel } from "@/components/admin/ui";
import { Smartphone, GitBranch, CheckCircle2 } from "lucide-react";
export default function AdminApps() {
  return (
    <div><AdminHeader title="Aplicativos" subtitle="Versões e distribuição do app mobile" />
      <div className="space-y-6 p-8">
        <div className="grid gap-4 md:grid-cols-3"><StatCard label="App" value="Smart Agenda" icon={Smartphone} hint="Expo / React Native" /><StatCard label="Versão atual" value="1.0.0" icon={GitBranch} /><StatCard label="Backend" value="Integrado" icon={CheckCircle2} hint="consome /api/mobile/v1" /></div>
        <Panel title="Contrato de integração Web↔Mobile">
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>O app consome o backend do SaaS via:</p>
            <p className="font-mono text-xs text-foreground">GET /api/mobile/v1/me</p>
            <p className="text-xs">→ perfil + tenant + plano efetivo + <strong className="text-foreground">mobile_unlocked</strong> (Professional+).</p>
            <p className="mt-2 font-mono text-xs text-foreground">GET /api/mobile/v1/sync?since=ISO</p>
            <p className="text-xs">→ clientes, serviços, produtos, profissionais e agendamentos do tenant (sincronização incremental).</p>
            <p className="mt-3">As regras de negócio, autenticação e dados vivem exclusivamente no SaaS — zero divergência Web↔Mobile.</p>
          </div>
        </Panel>
      </div>
    </div>
  );
}
