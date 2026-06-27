import { requireTenant } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { brl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Package, AlertTriangle } from "lucide-react";
export const metadata = { title: "Produtos & Estoque" };
export default async function ProdutosPage() {
  const { tenant, supabase } = await requireTenant();
  const { data: products } = await supabase.from("products").select("id,name,category,price,stock_quantity,low_stock_alert,is_active").eq("tenant_id", tenant.id).order("name");
  const list = products ?? [];
  const low = list.filter((p: any) => p.stock_quantity <= (p.low_stock_alert ?? 10));
  return (
    <div>
      <PageHeader title="Produtos & Estoque" subtitle={`${list.length} produtos · ${low.length} em baixa`} />
      <div className="space-y-6 p-6">
        {low.length > 0 && <div className="flex items-center gap-2 rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm text-accent-foreground"><AlertTriangle className="h-4 w-4" /> {low.length} produto(s) com estoque baixo.</div>}
        {list.length === 0 ? <div className="rounded-xl border border-dashed border-border p-12 text-center"><Package className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-semibold">Nenhum produto cadastrado</p></div> : (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm"><thead><tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground"><th className="px-4 py-3">Produto</th><th className="px-4 py-3">Categoria</th><th className="px-4 py-3">Preço</th><th className="px-4 py-3">Estoque</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-border">{list.map((p: any) => { const isLow = p.stock_quantity <= (p.low_stock_alert ?? 10); return (
              <tr key={p.id}><td className="px-4 py-3 font-medium">{p.name}</td><td className="px-4 py-3 text-muted-foreground">{p.category || "—"}</td><td className="px-4 py-3">{brl(p.price)}</td><td className="px-4 py-3">{p.stock_quantity}</td><td className="px-4 py-3">{isLow ? <Badge variant="warning">Repor</Badge> : <Badge variant="success">OK</Badge>}</td></tr>
            ); })}</tbody></table>
          </div>
        )}
      </div>
    </div>
  );
}
