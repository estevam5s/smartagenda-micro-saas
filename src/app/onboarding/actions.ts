"use server";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { redirect } from "next/navigation";
import { nanoid } from "nanoid";
export async function createTenantAction(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const name = String(formData.get("name") || "").trim();
  const type = String(formData.get("type") || "barbearia");
  if (!name) throw new Error("Informe o nome do negócio");
  const slug = `${slugify(name)}-${nanoid(5).toLowerCase()}`;
  const { error } = await supabase.rpc("create_tenant", { p_name: name, p_slug: slug, p_business_type: type });
  if (error) throw new Error(error.message);
  redirect("/app");
}
