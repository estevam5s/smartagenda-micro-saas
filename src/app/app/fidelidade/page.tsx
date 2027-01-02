import { requireTenant } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { brl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Gift, Star } from "lucide-react";
export const metadata = { title: "Fidelidade" };
export default async function FidelidadePage() {
  const { tenant, supabase } = await requireTenant();
  const [{ data: top }, { data: coupons }] = await Promise.all([
    supabase.from("clients").select("id,name,loyalty_points,cashback_balance").eq("tenant_id", tenant.id).order("loyalty_points", { ascending: false }).limit(20),
    supabase.from("coupons").select("*").eq("tenant_id", tenant.id).order("created_at", { ascending: false }),
  ]);
  return (
    <div>
      <PageHeader title="Fidelidade" subtitle="Pontos, cashback e cupons" />
      <div className="grid gap-6 p-6 lg:grid-cols-3">
        <div className="lg:col-span-2 overflow-hidden rounded-xl border border-border bg-card">
          <div className="border-b border-border px-4 py-3 font-semibold">Ranking de fidelidade</div>
          {(!top || top.length === 0) ? <p className="p-8 text-center text-sm text-muted-foreground"><Star className="mx-auto h-8 w-8 opacity-40" /><span className="mt-2 block">Sem clientes pontuados ainda.</span></p> : (
            <div className="divide-y divide-border">{top.map((c: any, i) => (
              <div key={c.id} className="flex items-center gap-3 px-4 py-2.5 text-sm"><span className="w-5 font-bold text-muted-foreground">{i + 1}</span><span className="flex-1 font-medium">{c.name}</span><Badge variant="default">{c.loyalty_points} pts</Badge><span className="text-muted-foreground">{brl(c.cashback_balance)}</span></div>
            ))}</div>
          )}
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="mb-3 font-semibold">Cupons</p>
          {(!coupons || coupons.length === 0) ? <p className="text-sm text-muted-foreground"><Gift className="mb-1 h-5 w-5 opacity-40" /><br />Crie cupons de desconto para campanhas.</p> : coupons.map((c: any) => (
            <div key={c.id} className="flex items-center justify-between border-b border-border py-2 text-sm last:border-0"><span className="font-mono font-semibold">{c.code}</span><span>{c.kind === "percent" ? `${c.value}%` : brl(c.value)}</span></div>
          ))}
        </div>
      </div>
    </div>
  );
}
