import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
export default async function AdminUsuarios() {
  const supabase = createAdminClient();
  const { data: users } = await supabase.from("users").select("id,email,full_name,role,platform_role,is_active,created_at,tenants(name)").order("created_at", { ascending: false }).limit(100);
  return (
    <div><AdminHeader title="Usuários" subtitle={`${users?.length ?? 0} usuários`} />
      <div className="p-8"><Table head={["Usuário", "Empresa", "Papel", "Plataforma", "Cadastro"]}>
        {(users ?? []).map((u: any) => <tr key={u.id}><td className="px-4 py-3"><p className="font-medium">{u.full_name || "—"}</p><p className="text-xs text-muted-foreground">{u.email}</p></td><td className="px-4 py-3 text-muted-foreground">{u.tenants?.name || "—"}</td><td className="px-4 py-3"><Badge variant="secondary">{u.role}</Badge></td><td className="px-4 py-3">{u.platform_role !== "user" ? <Badge variant="default">{u.platform_role}</Badge> : "—"}</td><td className="px-4 py-3 text-xs text-muted-foreground">{formatDistanceToNow(new Date(u.created_at), { addSuffix: true, locale: ptBR })}</td></tr>)}
      </Table></div>
    </div>
  );
}
