"use client";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Send, Loader2 } from "lucide-react";
type Msg = { role: "user" | "assistant"; content: string };
const SUGGESTIONS = ["Como foi meu faturamento nos últimos 30 dias?","Qual minha taxa de cancelamento e como reduzir?","Quais horários devo promover esta semana?","Sugira uma campanha para clientes inativos"];
export default function AssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState(""); const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);
  async function send(text: string) {
    if (!text.trim() || loading) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next); setInput(""); setLoading(true);
    setMessages((m) => [...m, { role: "assistant", content: "" }]);
    try {
      const res = await fetch("/api/ai/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || "Erro"); }
      const reader = res.body!.getReader(); const dec = new TextDecoder(); let acc = "";
      while (true) { const { done, value } = await reader.read(); if (done) break; acc += dec.decode(value, { stream: true }); setMessages((m) => { const c = [...m]; c[c.length - 1] = { role: "assistant", content: acc }; return c; }); }
    } catch (err: any) { setMessages((m) => { const c = [...m]; c[c.length - 1] = { role: "assistant", content: `⚠️ ${err.message}` }; return c; }); }
    finally { setLoading(false); }
  }
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-border px-6 py-3">
        <span className="grid h-8 w-8 place-items-center rounded-lg brand-gradient text-white"><Sparkles className="h-4 w-4" /></span>
        <div><h1 className="font-display font-semibold leading-tight">Assistente IA</h1><p className="text-xs text-muted-foreground">Insights e previsões do seu negócio</p></div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-6 py-8">
          {messages.length === 0 && (
            <div className="text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-xl brand-gradient text-white"><Sparkles className="h-7 w-7" /></div>
              <h2 className="mt-4 font-display text-2xl font-bold">Pergunte sobre a sua agenda 📊</h2>
              <p className="mt-1 text-sm text-muted-foreground">A IA usa seus dados de vendas e agendamentos para responder.</p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">{SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-xl border border-border bg-card p-3 text-left text-sm transition hover:border-primary/40">{s}</button>)}</div>
            </div>
          )}
          <div className="space-y-4">{messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
              <div className={m.role === "user" ? "max-w-[85%] rounded-xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground" : "w-full rounded-xl border border-border bg-card p-4"}>
                {m.role === "assistant" && !m.content ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : <div className="whitespace-pre-wrap text-sm leading-relaxed">{m.content}</div>}
              </div>
            </div>
          ))}<div ref={endRef} /></div>
        </div>
      </div>
      <div className="border-t border-border p-4">
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="mx-auto flex max-w-2xl gap-2">
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Pergunte sobre agenda, vendas, churn..." className="h-11" disabled={loading} />
          <Button type="submit" size="icon" className="h-11 w-11 shrink-0" disabled={loading || !input.trim()}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}</Button>
        </form>
      </div>
    </div>
  );
}
