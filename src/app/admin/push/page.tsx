import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, StatCard, Table, EmptyState } from "@/components/admin/ui";
import { Bell, Smartphone, Apple } from "lucide-react";
export default async function AdminPush() {
  const supabase = createAdminClient();
  const { data: devices } = await supabase.from("devices").select("platform,created_at,users(email)").order("created_at", { ascending: false }).limit(100);
  const ios = (devices ?? []).filter((d: any) => d.platform === "ios").length;
  const android = (devices ?? []).filter((d: any) => d.platform === "android").length;
  return (
    <div><AdminHeader title="Push Notifications" subtitle="Dispositivos registrados (Expo/FCM/APNs)" />
      <div className="space-y-6 p-8">
        <div className="grid gap-4 md:grid-cols-3"><StatCard label="Dispositivos" value={devices?.length ?? 0} icon={Bell} /><StatCard label="iOS" value={ios} icon={Apple} /><StatCard label="Android" value={android} icon={Smartphone} /></div>
        {(!devices || devices.length === 0) ? <EmptyState>Nenhum dispositivo registrado. O app registra o push token ao logar (Professional+).</EmptyState> : (
          <Table head={["Usuário", "Plataforma", "Registrado"]}>{devices.map((d: any, i) => <tr key={i}><td className="px-4 py-3 text-xs text-muted-foreground">{d.users?.email}</td><td className="px-4 py-3 capitalize">{d.platform}</td><td className="px-4 py-3 text-xs text-muted-foreground">{new Date(d.created_at).toLocaleDateString("pt-BR")}</td></tr>)}</Table>
        )}
      </div>
    </div>
  );
}
