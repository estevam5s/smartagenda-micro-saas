import { createClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

/** GET /api/mobile/v1/sync?since=ISO — devolve dados do tenant para o app sincronizar.
 * O app continua podendo ler direto do Supabase (RLS); este endpoint é o contrato oficial
 * de sincronização incremental e funciona como camada anti-divergência Web↔Mobile. */
export async function GET(req: Request) {
  const auth = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!auth) return Response.json({ error: "missing_token" }, { status: 401 });
  const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { data: { user }, error } = await anon.auth.getUser(auth);
  if (error || !user) return Response.json({ error: "invalid_token" }, { status: 401 });

  const admin = createAdminClient();
  const { data: profile } = await admin.from("users").select("tenant_id").eq("id", user.id).single();
  if (!profile?.tenant_id) return Response.json({ error: "no_tenant" }, { status: 403 });
  const t = profile.tenant_id;
  const since = new URL(req.url).searchParams.get("since");
  const q = (table: string) => { let b = admin.from(table).select("*").eq("tenant_id", t); if (since) b = b.gte("updated_at", since); return b; };

  const [clients, services, products, barbers, appointments] = await Promise.all([
    q("clients"), q("services"), q("products"), admin.from("barbers").select("*").eq("tenant_id", t),
    admin.from("appointments").select("*").eq("tenant_id", t).gte("scheduled_at", new Date(Date.now() - 30 * 864e5).toISOString()),
  ]);
  return Response.json({
    synced_at: new Date().toISOString(),
    clients: clients.data ?? [], services: services.data ?? [], products: products.data ?? [],
    barbers: barbers.data ?? [], appointments: appointments.data ?? [],
  }, { headers: { "Cache-Control": "no-store" } });
}
