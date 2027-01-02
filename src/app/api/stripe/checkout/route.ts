import { requireTenant } from "@/lib/data/context";
import { stripe } from "@/lib/stripe";
export const runtime = "nodejs";
export async function POST(req: Request) {
  const { tenant, user, supabase } = await requireTenant();
  const { slug, interval } = await req.json();
  const { data: plan } = await supabase.from("plans").select("*").eq("slug", slug).single();
  if (!plan) return Response.json({ error: "Plano inválido" }, { status: 400 });
  const priceId = interval === "year" ? plan.stripe_price_id_yearly : plan.stripe_price_id_monthly;
  if (!priceId) return Response.json({ error: "Preço não configurado" }, { status: 400 });
  let customerId = tenant.stripe_customer_id as string | undefined;
  if (!customerId) {
    const customer = await stripe.customers.create({ email: user.email, name: tenant.name, metadata: { tenant_id: tenant.id } });
    customerId = customer.id;
    await supabase.from("tenants").update({ stripe_customer_id: customerId }).eq("id", tenant.id);
  }
  const origin = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
  const session = await stripe.checkout.sessions.create({
    customer: customerId, mode: "subscription", line_items: [{ price: priceId, quantity: 1 }], allow_promotion_codes: true,
    subscription_data: { metadata: { tenant_id: tenant.id, plan_slug: slug, app: "smartagenda" } }, metadata: { tenant_id: tenant.id, plan_slug: slug, app: "smartagenda" },
    success_url: `${origin}/app/billing?success=1`, cancel_url: `${origin}/app/billing?canceled=1`,
  });
  return Response.json({ url: session.url });
}
