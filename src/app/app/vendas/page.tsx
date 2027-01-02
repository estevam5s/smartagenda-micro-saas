import { requireTenant } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { brl } from "@/lib/utils";
import { ShoppingCart } from "lucide-react";
import { format } from "date-fns";
export const metadata = { title: "Vendas / Caixa" };
export default async function VendasPage() {
  const { tenant, supabase } = await requireTenant();
  const { data: sales } = await supabase.from("sales").select("id,sale_date,total,discount_amount,clients(name)").eq("tenant_id", tenant.id).order("sale_date", { ascending: false }).limit(50);
  const list = sales ?? [];
  const total = list.reduce((s: number, x: any) => s + Number(x.total), 0);
  return (
    <div>
      <PageHeader title="Vendas / Caixa" subtitle={`${list.length} vendas recentes · ${brl(total)}`} />
      <div className="p-6">
        {list.length === 0 ? <div className="rounded-xl border border-dashed border-border p-12 text-center"><ShoppingCart className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-semibold">Nenhuma venda registrada</p><p className="text-sm text-muted-foreground">Vendas concluídas a partir de agendamentos aparecem aqui.</p></div> : (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm"><thead><tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground"><th className="px-4 py-3">Data</th><th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Desconto</th><th className="px-4 py-3">Total</th></tr></thead>
            <tbody className="divide-y divide-border">{list.map((s: any) => (
              <tr key={s.id}><td className="px-4 py-3 text-xs text-muted-foreground">{format(new Date(s.sale_date), "dd/MM/yyyy HH:mm")}</td><td className="px-4 py-3">{s.clients?.name || "—"}</td><td className="px-4 py-3 text-muted-foreground">{brl(s.discount_amount)}</td><td className="px-4 py-3 font-semibold">{brl(s.total)}</td></tr>
            ))}</tbody></table>
          </div>
        )}
      </div>
    </div>
  );
}
