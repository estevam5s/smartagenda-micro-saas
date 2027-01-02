import { requireTenant } from "@/lib/data/context";
import { getEffectivePlan, checkUsage } from "@/lib/billing/limits";
import { BillingClient } from "@/components/app/billing-client";
export const metadata = { title: "Plano & Faturamento" };
export default async function BillingPage() {
  const { tenant, supabase } = await requireTenant();
  const [{ data: plans }, plan] = await Promise.all([
    supabase.from("plans").select("*").eq("is_active", true).order("sort_order"),
    getEffectivePlan(tenant.id),
  ]);
  const aiUsage = await checkUsage(tenant.id, "ai_actions", plan.limits.ai_actions);
  return <BillingClient plans={plans ?? []} current={plan} aiUsage={aiUsage} />;
}
