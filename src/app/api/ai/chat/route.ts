import { requireTenant } from "@/lib/data/context";
import { streamChat, hasAIKey } from "@/lib/ai/provider";
import { getEffectivePlan, checkUsage, incrementUsage } from "@/lib/billing/limits";
export const runtime = "nodejs";
export const maxDuration = 60;
export async function POST(req: Request) {
  const { tenant, user, supabase } = await requireTenant();
  if (!hasAIKey()) return Response.json({ error: "IA ainda não configurada neste ambiente. Adicione ANTHROPIC_API_KEY ou OPENAI_API_KEY." }, { status: 503 });
  const { messages } = (await req.json()) as { messages: { role: "user" | "assistant"; content: string }[] };
  const plan = await getEffectivePlan(tenant.id);
  const usage = await checkUsage(tenant.id, "ai_actions", plan.limits.ai_actions);
  if (!usage.allowed) return Response.json({ error: `Limite de ${usage.limit} ações de IA/mês atingido no plano ${plan.slug}. Faça upgrade.` }, { status: 402 });

  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const [{ data: sales }, { data: appts }, { count: clientCount }] = await Promise.all([
    supabase.from("sales").select("total,sale_date").eq("tenant_id", tenant.id).gte("sale_date", since),
    supabase.from("appointments").select("status,scheduled_at").eq("tenant_id", tenant.id).gte("scheduled_at", since),
    supabase.from("clients").select("*", { count: "exact", head: true }).eq("tenant_id", tenant.id),
  ]);
  const revenue = (sales ?? []).reduce((s: number, x: any) => s + Number(x.total), 0);
  const apptList = appts ?? [];
  const cancelled = apptList.filter((a: any) => a.status === "cancelled" || a.status === "no_show").length;
  const context = `Negócio: ${tenant.name}
Período: últimos 30 dias.
Faturamento: R$${revenue.toFixed(2)} em ${sales?.length ?? 0} vendas (ticket médio R$${sales?.length ? (revenue / sales.length).toFixed(2) : "0"}).
Agendamentos: ${apptList.length} (${cancelled} cancelados/no-show — taxa ${apptList.length ? Math.round((cancelled / apptList.length) * 100) : 0}%).
Clientes cadastrados: ${clientCount ?? 0}.`;

  const system = `Você é o assistente de gestão do SmartAgenda, um SaaS para barbearias, salões e clínicas de estética. Responda em português do Brasil, objetivo e prático, em Markdown curto. Use os DADOS DO NEGÓCIO para previsão de demanda/faturamento, análise de cancelamentos/churn, sugestão de horários e campanhas. Quando faltar dado, oriente a registrar agendamentos/vendas.

DADOS DO NEGÓCIO:
${context}`;

  let stream: ReadableStream<Uint8Array>;
  try { stream = await streamChat([{ role: "system", content: system }, ...messages.map((m) => ({ role: m.role, content: m.content }))], { temperature: 0.5, maxTokens: 1100 }); }
  catch (e: any) { return Response.json({ error: e.message }, { status: 500 }); }
  incrementUsage(tenant.id, "ai_actions").catch(() => {});
  supabase.from("ai_usage").insert({ tenant_id: tenant.id, user_id: user.id, feature: "assistant" }).then(() => {}, () => {});
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" } });
}
