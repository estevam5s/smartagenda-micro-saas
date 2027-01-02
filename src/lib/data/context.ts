import "server-only";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function getSessionUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

/** Usuário autenticado + perfil (public.users). Redireciona p/ /login se ausente. */
export async function requireUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("users").select("*").eq("id", user.id).single();
  return { user, profile, supabase };
}

export async function requireAdmin() {
  const ctx = await requireUser();
  if (!ctx.profile || !["admin", "superadmin"].includes(ctx.profile.platform_role)) redirect("/app");
  return ctx;
}

export type TenantLite = {
  id: string; name: string; slug: string; plan: string; logo_url: string | null;
  trial_ends_at: string | null; stripe_customer_id: string | null; business_type: string | null;
};

/**
 * Resolve o tenant ativo do usuário (modelo do app: users.tenant_id).
 * Redireciona p/ /onboarding se o usuário ainda não tem tenant.
 */
export async function requireTenant() {
  const { user, profile, supabase } = await requireUser();
  if (!profile?.tenant_id) redirect("/onboarding");

  const { data: tenant } = await supabase
    .from("tenants")
    .select("id,name,slug,plan,logo_url,trial_ends_at,stripe_customer_id,business_type")
    .eq("id", profile.tenant_id)
    .single();

  if (!tenant) redirect("/onboarding");
  return { user, profile, supabase, tenant: tenant as TenantLite, role: profile.role as string };
}
