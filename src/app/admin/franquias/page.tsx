import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table, EmptyState } from "@/components/admin/ui";
export default async function AdminFranquias() {
  const supabase = createAdminClient();
  const { data: fr } = await supabase.from("franchises").select("id,name,code,royalty_pct,tenants(name)").order("created_at", { ascending: false });
  return (
    <div><AdminHeader title="Franquias" subtitle={`${fr?.length ?? 0} franquias`} />
      <div className="p-8">{(!fr || fr.length === 0) ? <EmptyState>Nenhuma franquia cadastrada. Disponível no plano Enterprise.</EmptyState> : (
        <Table head={["Franquia", "Rede", "Código", "Royalty"]}>{fr.map((f: any) => <tr key={f.id}><td className="px-4 py-3 font-medium">{f.name}</td><td className="px-4 py-3 text-muted-foreground">{f.tenants?.name}</td><td className="px-4 py-3">{f.code || "—"}</td><td className="px-4 py-3">{f.royalty_pct}%</td></tr>)}</Table>
      )}</div>
    </div>
  );
}
