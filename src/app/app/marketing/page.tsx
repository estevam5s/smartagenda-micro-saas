import { requireTenant } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Megaphone, MessageCircle, Mail, Smartphone } from "lucide-react";
export const metadata = { title: "Marketing" };
export default async function MarketingPage() {
  const { tenant, supabase } = await requireTenant();
  const { data: campaigns } = await supabase.from("marketing_campaigns").select("*").eq("tenant_id", tenant.id).order("created_at", { ascending: false });
  const channels = [{ icon: MessageCircle, name: "WhatsApp", desc: "Lembretes e campanhas" }, { icon: Smartphone, name: "SMS", desc: "Confirmações rápidas" }, { icon: Mail, name: "E-mail", desc: "Novidades e promoções" }];
  return (
    <div>
      <PageHeader title="Marketing" subtitle="Campanhas e relacionamento" />
      <div className="space-y-6 p-6">
        <div className="grid gap-3 sm:grid-cols-3">{channels.map((c) => (
          <div key={c.name} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"><span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><c.icon className="h-5 w-5" /></span><div><p className="font-semibold">{c.name}</p><p className="text-xs text-muted-foreground">{c.desc}</p></div></div>
        ))}</div>
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="border-b border-border px-4 py-3 font-semibold">Campanhas</div>
          {(!campaigns || campaigns.length === 0) ? <p className="p-8 text-center text-sm text-muted-foreground"><Megaphone className="mx-auto h-8 w-8 opacity-40" /><span className="mt-2 block">Nenhuma campanha criada. Disponível no plano Business+.</span></p> : (
            <div className="divide-y divide-border">{campaigns.map((c: any) => (
              <div key={c.id} className="flex items-center gap-3 px-4 py-3 text-sm"><span className="flex-1 font-medium">{c.name}</span><Badge variant="secondary">{c.channel}</Badge><Badge variant={c.status === "sent" ? "success" : "secondary"}>{c.status}</Badge></div>
            ))}</div>
          )}
        </div>
      </div>
    </div>
  );
}
