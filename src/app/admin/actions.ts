"use server";
import { requireAdmin } from "@/lib/data/context";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
export async function toggleFlag(key: string, value: boolean) {
  await requireAdmin();
  await createAdminClient().from("feature_flags").update({ is_enabled: value, updated_at: new Date().toISOString() }).eq("key", key);
  revalidatePath("/admin/flags");
}
export async function updateSetting(key: string, value: any) {
  await requireAdmin();
  await createAdminClient().from("app_settings").upsert({ key, value, updated_at: new Date().toISOString() });
  revalidatePath("/admin/configuracoes");
}
