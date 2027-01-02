import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { SettingsEditor } from "@/components/admin/settings-editor";
export default async function AdminConfiguracoes() {
  const { data: settings } = await createAdminClient().from("app_settings").select("*").order("key");
  return <div><AdminHeader title="Configurações" subtitle="Parâmetros globais da plataforma" /><div className="space-y-4 p-8">{(settings ?? []).map((s: any) => <Panel key={s.key} title={s.key}><SettingsEditor settingKey={s.key} value={s.value} /></Panel>)}</div></div>;
}
