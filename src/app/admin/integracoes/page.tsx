import { AdminHeader, Panel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
const CATALOG = [
  { name: "WhatsApp", desc: "Lembretes e campanhas", group: "Comunicação" },
  { name: "Google Calendar", desc: "Sincronizar agenda", group: "Calendário" },
  { name: "Apple Calendar", desc: "Sincronizar agenda", group: "Calendário" },
  { name: "Outlook", desc: "Sincronizar agenda", group: "Calendário" },
  { name: "Stripe", desc: "Pagamentos e assinaturas", group: "Pagamentos" },
  { name: "Mercado Pago", desc: "PIX e cartão", group: "Pagamentos" },
  { name: "Firebase", desc: "Push e mensageria", group: "Mobile" },
  { name: "Expo", desc: "Build e OTA do app", group: "Mobile" },
  { name: "Zapier", desc: "Automação no-code", group: "Automação" },
  { name: "Make", desc: "Cenários de automação", group: "Automação" },
  { name: "n8n", desc: "Workflows", group: "Automação" },
  { name: "API REST", desc: "Acesso programático", group: "API" },
  { name: "Webhooks", desc: "Eventos HTTP", group: "API" },
  { name: "MCP", desc: "Model Context Protocol", group: "API" },
];
export default function AdminIntegracoes() {
  const groups = Array.from(new Set(CATALOG.map((c) => c.group)));
  return (
    <div><AdminHeader title="Integrações" subtitle="Conecte o SmartAgenda às suas ferramentas" />
      <div className="space-y-6 p-8">{groups.map((g) => (
        <Panel key={g} title={g}><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{CATALOG.filter((c) => c.group === g).map((c) => (
          <div key={c.name} className="flex items-start justify-between rounded-lg border border-border p-3"><div><p className="font-medium">{c.name}</p><p className="text-xs text-muted-foreground">{c.desc}</p></div><Badge variant="secondary">Disponível</Badge></div>
        ))}</div></Panel>
      ))}</div>
    </div>
  );
}
