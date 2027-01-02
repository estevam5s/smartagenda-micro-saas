import { requireTenant } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { brl } from "@/lib/utils";
import { DollarSign, TrendingUp, Receipt } from "lucide-react";
export const metadata = { title: "Financeiro" };
export default async function FinanceiroPage() {
  const { tenant, supabase } = await requireTenant();
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const { data: sales } = await supabase.from("sales").select("total").eq("tenant_id", tenant.id).gte("sale_date", since);
  const { data: payments } = await supabase.from("payments").select("payment_method,amount").eq("tenant_id", tenant.id).gte("payment_date", since);
  const revenue = (sales ?? []).reduce((s: number, x: any) => s + Number(x.total), 0);
  const byMethod: Record<string, number> = {};
  (payments ?? []).forEach((p: any) => { byMethod[p.payment_method] = (byMethod[p.payment_method] || 0) + Number(p.amount); });
  const stats = [{ label: "Faturamento (30d)", value: brl(revenue), icon: DollarSign }, { label: "Vendas", value: sales?.length ?? 0, icon: Receipt }, { label: "Ticket médio", value: brl(sales?.length ? revenue / sales.length : 0), icon: TrendingUp }];
  const methodLabels: Record<string, string> = { cash: "Dinheiro", pix: "PIX", credit_card: "Crédito", debit_card: "Débito", other: "Outro" };
  return (
    <div>
      <PageHeader title="Financeiro" subtitle="Fluxo de caixa dos últimos 30 dias" />
      <div className="space-y-6 p-6">
        <div className="grid gap-3 md:grid-cols-3">{stats.map((s) => <div key={s.label} className="rounded-xl border border-border bg-card p-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><s.icon className="h-4 w-4" /></span><p className="mt-3 font-display text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>)}</div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="mb-3 font-semibold">Recebimentos por método</p>
          {Object.keys(byMethod).length === 0 ? <p className="text-sm text-muted-foreground">Sem recebimentos no período.</p> : Object.entries(byMethod).map(([m, v]) => (
            <div key={m} className="flex items-center justify-between border-b border-border py-2 text-sm last:border-0"><span>{methodLabels[m] || m}</span><span className="font-semibold">{brl(v)}</span></div>
          ))}
        </div>
      </div>
    </div>
  );
}
