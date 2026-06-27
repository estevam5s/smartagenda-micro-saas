import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { PlanLimits, PlanSlug } from "@/lib/constants";
import { APP_UNLOCK_PLANS } from "@/lib/constants";
export type EffectivePlan = { slug: PlanSlug; status: string; inTrial: boolean; trialEndsAt: string | null; limits: PlanLimits; mobileUnlocked: boolean };
const FALLBACK: Record<PlanSlug, PlanLimits> = {
  free: { units: 1, users: 1, clients: 50, appointments_month: 100, ai_actions: 10, mobile_app: false },
  starter: { units: 1, users: 3, clients: -1, appointments_month: -1, ai_actions: 50, mobile_app: false },
  professional: { units: 1, users: 10, clients: -1, appointments_month: -1, ai_actions: 1000, mobile_app: true },
  business: { units: 10, users: -1, clients: -1, appointments_month: -1, ai_actions: -1, mobile_app: true },
  enterprise: { units: -1, users: -1, clients: -1, appointments_month: -1, ai_actions: -1, mobile_app: true },
};
export async function getEffectivePlan(tenantId: string): Promise<EffectivePlan> {
  const supabase = createClient();
  const { data: sub } = await supabase.from("subscriptions").select("plan_slug,status,trial_ends_at").eq("tenant_id", tenantId).maybeSingle();
  const now = Date.now();
  const trialEndsAt = sub?.trial_ends_at ?? null;
  const trialActive = !!trialEndsAt && new Date(trialEndsAt).getTime() > now;
  let slug: PlanSlug = "free";
  if (sub?.status === "active") slug = (sub.plan_slug as PlanSlug) ?? "free";
  else if (sub?.status === "trialing" && trialActive) slug = "professional";
  const { data: plan } = await supabase.from("plans").select("limits").eq("slug", slug).maybeSingle();
  const limits = (plan?.limits as PlanLimits) ?? FALLBACK[slug];
  return { slug, status: sub?.status ?? "free", inTrial: trialActive, trialEndsAt, limits, mobileUnlocked: APP_UNLOCK_PLANS.includes(slug) };
}
function periodKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; }
export async function checkUsage(tenantId: string, metric: "ai_actions", limit: number) {
  if (limit < 0) return { allowed: true, used: 0, limit: -1 };
  const supabase = createClient();
  const { data } = await supabase.from("usage_counters").select("value").eq("tenant_id", tenantId).eq("metric", metric).eq("period", periodKey()).maybeSingle();
  const used = data?.value ?? 0;
  return { allowed: used < limit, used, limit };
}
export async function incrementUsage(tenantId: string, metric: "ai_actions", by = 1) {
  const supabase = createClient();
  const period = periodKey();
  const { data } = await supabase.from("usage_counters").select("id,value").eq("tenant_id", tenantId).eq("metric", metric).eq("period", period).maybeSingle();
  if (data) await supabase.from("usage_counters").update({ value: data.value + by, updated_at: new Date().toISOString() }).eq("id", data.id);
  else await supabase.from("usage_counters").insert({ tenant_id: tenantId, metric, period, value: by });
}
