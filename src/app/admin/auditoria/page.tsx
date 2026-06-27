import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table, EmptyState } from "@/components/admin/ui";
export default async function AdminAuditoria() {
  const supabase = createAdminClient();
  const { data: logs } = await supabase.from("audit_logs").select("action,entity_type,entity_id,created_at,users(email)").order("created_at", { ascending: false }).limit(100);
  return <div><AdminHeader title="Auditoria" subtitle="Eventos sensíveis do sistema" /><div className="p-8">{(!logs || logs.length === 0) ? <EmptyState>Nenhum evento de auditoria registrado.</EmptyState> : <Table head={["Ator", "Ação", "Entidade", "Quando"]}>{logs.map((l: any, i) => <tr key={i}><td className="px-4 py-3 text-xs text-muted-foreground">{l.users?.email || "sistema"}</td><td className="px-4 py-3 font-medium">{l.action}</td><td className="px-4 py-3 text-muted-foreground">{l.entity_type}</td><td className="px-4 py-3 text-xs text-muted-foreground">{new Date(l.created_at).toLocaleString("pt-BR")}</td></tr>)}</Table>}</div></div>;
}
