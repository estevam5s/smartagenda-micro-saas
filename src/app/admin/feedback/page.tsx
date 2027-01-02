import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createClient as createSb } from "@supabase/supabase-js";
export const dynamic = "force-dynamic";
type F = { id:number; name:string|null; email:string|null; type:string; message:string; created_at:string };
const TL:Record<string,string>={sugestao:"Sugestão",elogio:"Elogio",critica:"Crítica",bug:"Problema",outro:"Outro"};
export default async function AdminFeedback() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const adminEmail = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "").toLowerCase();
  if (!user || (user.email || "").toLowerCase() !== adminEmail) redirect("/");
  const sb = createSb(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE || process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data } = await sb.from("feedback").select("*").order("created_at",{ascending:false}).limit(300);
  const items = (data ?? []) as F[];
  return (<div className="mx-auto max-w-4xl px-4 py-8"><h1 className="text-2xl font-bold">Feedbacks</h1><p className="mt-1 text-sm text-slate-500">{items.length} mensagem(ns).</p>{items.length===0?(<div className="mt-6 rounded-2xl border border-dashed py-16 text-center text-slate-400">Nenhum feedback ainda.</div>):(<div className="mt-6 space-y-3">{items.map(f=>(<div key={f.id} className="rounded-xl border p-4"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-medium text-sky-600">{TL[f.type]??f.type}</span><span className="text-sm font-medium">{f.name||"Anônimo"}</span>{f.email&&<span className="text-xs text-slate-400">· {f.email}</span>}<span className="ml-auto text-xs text-slate-400">{new Date(f.created_at).toLocaleString("pt-BR")}</span></div><p className="mt-2 whitespace-pre-wrap text-sm">{f.message}</p></div>))}</div>)}</div>);
}
