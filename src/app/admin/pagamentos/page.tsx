import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table, StatCard } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { brl } from "@/lib/utils";
import { DollarSign, RotateCcw } from "lucide-react";
export default async function AdminPagamentos() {
  const supabase = createAdminClient();
  const { data: payments } = await supabase.from("saas_payments").select("id,amount,status,is_refunded,invoice_url,created_at,tenants(name)").order("created_at", { ascending: false }).limit(100);
  const total = (payments ?? []).filter((p: any) => !p.is_refunded).reduce((s: number, p: any) => s + Number(p.amount), 0);
  const refunded = (payments ?? []).filter((p: any) => p.is_refunded).reduce((s: number, p: any) => s + Number(p.amount), 0);
  return (
    <div><AdminHeader title="Pagamentos (Stripe)" subtitle="Transações da plataforma" />
      <div className="space-y-6 p-8">
        <div className="grid gap-4 md:grid-cols-3"><StatCard label="Receita líquida" value={brl(total - refunded)} icon={DollarSign} /><StatCard label="Total processado" value={brl(total)} icon={DollarSign} /><StatCard label="Reembolsado" value={brl(refunded)} icon={RotateCcw} /></div>
        <Table head={["Empresa", "Valor", "Status", "Data", "Fatura"]}>
          {(payments ?? []).length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Nenhum pagamento registrado</td></tr>}
          {(payments ?? []).map((p: any) => <tr key={p.id}><td className="px-4 py-3 text-xs text-muted-foreground">{p.tenants?.name || "—"}</td><td className="px-4 py-3 font-medium">{brl(p.amount)}</td><td className="px-4 py-3">{p.is_refunded ? <Badge variant="destructive">reembolsado</Badge> : <Badge variant="success">{p.status}</Badge>}</td><td className="px-4 py-3 text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString("pt-BR")}</td><td className="px-4 py-3">{p.invoice_url ? <a href={p.invoice_url} target="_blank" className="text-primary hover:underline">ver</a> : "—"}</td></tr>)}
        </Table>
      </div>
    </div>
  );
}
