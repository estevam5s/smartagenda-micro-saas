"use server";
import { requireTenant } from "@/lib/data/context";
import { revalidatePath } from "next/cache";
export async function updateProfile(full_name: string, phone: string) {
  const { user, supabase } = await requireTenant();
  await supabase.from("users").update({ full_name, phone }).eq("id", user.id);
  revalidatePath("/app/settings");
}
export async function updateTenant(name: string) {
  const { tenant, supabase } = await requireTenant();
  await supabase.from("tenants").update({ name }).eq("id", tenant.id);
  revalidatePath("/app/settings");
}
