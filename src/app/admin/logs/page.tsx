import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table, EmptyState } from "@/components/admin/ui";
export default async function AdminLogs() {
  const supabase = createAdminClient();
  const { data: logs } = await supabase.from("cron_run_log").select("*").order("ran_at", { ascending: false }).limit(100);
  return <div><AdminHeader title="Logs" subtitle="Execuções de jobs e processos" /><div className="p-8">{(!logs || logs.length === 0) ? <EmptyState>Nenhum log registrado ainda.</EmptyState> : <Table head={["Job", "Status", "Detalhe", "Quando"]}>{logs.map((l: any) => <tr key={l.id}><td className="px-4 py-3 font-medium">{l.job}</td><td className="px-4 py-3">{l.status}</td><td className="px-4 py-3 text-xs text-muted-foreground">{l.detail}</td><td className="px-4 py-3 text-xs text-muted-foreground">{new Date(l.ran_at).toLocaleString("pt-BR")}</td></tr>)}</Table>}</div></div>;
}
