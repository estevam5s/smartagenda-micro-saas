import { requireTenant } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { brl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { UserCog } from "lucide-react";
export const metadata = { title: "Profissionais" };
export default async function ProfissionaisPage() {
  const { tenant, supabase } = await requireTenant();
  const { data: barbers } = await supabase.from("barbers").select("id,specialty,commission_rate,monthly_goal,is_active,users(full_name,email)").eq("tenant_id", tenant.id);
  const list = barbers ?? [];
  return (
    <div>
      <PageHeader title="Profissionais" subtitle={`${list.length} na equipe`} />
      <div className="p-6">
        {list.length === 0 ? <div className="rounded-xl border border-dashed border-border p-12 text-center"><UserCog className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-semibold">Nenhum profissional</p></div> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((b: any) => (
              <div key={b.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-primary/10 font-bold text-primary">{(b.users?.full_name || "P").slice(0,1)}</span>
                  <div className="flex-1"><p className="font-semibold">{b.users?.full_name || "Profissional"}</p><p className="text-xs text-muted-foreground">{b.specialty || "Geral"}</p></div>
                  {b.is_active ? <Badge variant="success">Ativo</Badge> : <Badge variant="secondary">Inativo</Badge>}
                </div>
                <div className="mt-3 flex justify-between text-sm"><span className="text-muted-foreground">Comissão</span><span className="font-semibold">{b.commission_rate}%</span></div>
                {b.monthly_goal > 0 && <div className="mt-1 flex justify-between text-sm"><span className="text-muted-foreground">Meta mensal</span><span className="font-semibold">{brl(b.monthly_goal)}</span></div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
