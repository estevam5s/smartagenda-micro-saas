import { createClient } from "@supabase/supabase-js";
import { getEffectivePlan } from "@/lib/billing/limits";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

/** GET /api/mobile/v1/me — Authorization: Bearer <supabase access token>.
 * Retorna perfil + tenant + plano efetivo + se o app está liberado (Professional+). */
export async function GET(req: Request) {
  const auth = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!auth) return Response.json({ error: "missing_token" }, { status: 401 });
  const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { data: { user }, error } = await anon.auth.getUser(auth);
  if (error || !user) return Response.json({ error: "invalid_token" }, { status: 401 });

  const admin = createAdminClient();
  const { data: profile } = await admin.from("users").select("id,tenant_id,full_name,email,role,avatar_url").eq("id", user.id).single();
  if (!profile?.tenant_id) return Response.json({ user: profile, tenant: null, plan: null, mobile_unlocked: false });
  const { data: tenant } = await admin.from("tenants").select("id,name,slug,plan,logo_url,settings").eq("id", profile.tenant_id).single();
  const plan = await getEffectivePlan(profile.tenant_id);
  return Response.json({
    user: profile, tenant,
    plan: { slug: plan.slug, status: plan.status, in_trial: plan.inTrial, trial_ends_at: plan.trialEndsAt },
    mobile_unlocked: plan.mobileUnlocked,
    limits: plan.limits,
  }, { headers: { "Cache-Control": "no-store" } });
}
