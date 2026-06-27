import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader } from "@/components/admin/ui";
import { FlagToggle } from "@/components/admin/flag-toggle";
export default async function AdminFlags() {
  const { data: flags } = await createAdminClient().from("feature_flags").select("*").order("key");
  return <div><AdminHeader title="Feature Flags" subtitle="Ative ou desative funcionalidades em produção" /><div className="space-y-2 p-8">{(flags ?? []).map((f: any) => <FlagToggle key={f.key} flag={f} />)}</div></div>;
}
