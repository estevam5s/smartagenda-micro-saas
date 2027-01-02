import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
export default async function AdminEmpresas() {
  const supabase = createAdminClient();
  const { data: tenants } = await supabase.from("tenants").select("id,name,slug,plan,business_type,is_franchisor,created_at").order("created_at", { ascending: false }).limit(100);
  return (
    <div><AdminHeader title="Empresas" subtitle={`${tenants?.length ?? 0} empresas (tenants)`} />
      <div className="p-8"><Table head={["Empresa", "Plano", "Segmento", "Tipo", "Criada"]}>
        {(tenants ?? []).map((t: any) => <tr key={t.id}><td className="px-4 py-3"><p className="font-medium">{t.name}</p><p className="text-xs text-muted-foreground">{t.slug}</p></td><td className="px-4 py-3 capitalize">{t.plan}</td><td className="px-4 py-3 capitalize text-muted-foreground">{t.business_type}</td><td className="px-4 py-3">{t.is_franchisor ? <Badge variant="warning">Franqueadora</Badge> : <Badge variant="secondary">Empresa</Badge>}</td><td className="px-4 py-3 text-xs text-muted-foreground">{formatDistanceToNow(new Date(t.created_at), { addSuffix: true, locale: ptBR })}</td></tr>)}
      </Table></div>
    </div>
  );
}
