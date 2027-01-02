"use client";
import { useEffect, useState } from "react";

const LOGOS = [
  { key: "logo_site_px", label: "Logo do site", hint: "Cabeçalho / navbar" },
  { key: "logo_login_px", label: "Logo de login/registro", hint: "Telas de acesso" },
  { key: "logo_dashboard_px", label: "Logo do dashboard", hint: "Painel do usuário" },
  { key: "logo_admin_px", label: "Logo do admin", hint: "Painel administrativo" },
  { key: "logo_stripe_px", label: "Logo dos produtos Stripe", hint: "Checkout / faturas" },
  { key: "favicon_px", label: "Favicon", hint: "Ícone ao lado da URL" },
];
const INFO = [
  { key: "company_name", label: "Nome da empresa", ph: "SmartAgenda" },
  { key: "company_email", label: "E-mail de contato", ph: "contato@empresa.com" },
  { key: "company_phone", label: "Telefone", ph: "(00) 00000-0000" },
  { key: "company_address", label: "Endereço", ph: "Rua, nº, cidade/UF" },
  { key: "company_cnpj", label: "CNPJ", ph: "00.000.000/0001-00" },
];

export default function MarcaPage() {
  const [form, setForm] = useState<Record<string, any>>({});
  const [state, setState] = useState<"loading" | "ok" | "denied">("loading");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/admin/brand", { cache: "no-store" });
      if (!res.ok) { setState("denied"); return; }
      const json = await res.json();
      setForm(json.settings || {}); setState("ok");
    })();
  }, []);

  const save = async () => {
    setSaving(true); setMsg("");
    const res = await fetch("/api/admin/brand", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setSaving(false);
    setMsg(res.ok ? "Salvo com sucesso ✓" : "Erro ao salvar");
  };
  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  if (state === "loading") return <div className="p-6 text-muted-foreground">Carregando…</div>;
  if (state === "denied") return <div className="p-6 text-muted-foreground">Acesso restrito ao administrador.</div>;

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-bold">Personalização da marca</h1>
      <p className="mt-1 text-sm text-muted-foreground">Ajuste os tamanhos das logos e as informações institucionais exibidas no site.</p>

      <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Tamanhos das logos (px)</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {LOGOS.map((l) => (
          <label key={l.key} className="rounded-xl border bg-card p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{l.label}</span>
              <input type="number" min={8} max={512} value={form[l.key] ?? ""} onChange={(e) => set(l.key, e.target.value)}
                className="w-20 rounded-lg border bg-background px-2 py-1 text-right text-sm" />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{l.hint}</p>
          </label>
        ))}
      </div>

      <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Informações institucionais</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {INFO.map((i) => (
          <label key={i.key} className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground">{i.label}</span>
            <input type="text" placeholder={i.ph} value={form[i.key] ?? ""} onChange={(e) => set(i.key, e.target.value)}
              className="rounded-lg border bg-card px-3 py-2 text-sm" />
          </label>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-3">
        <button onClick={save} disabled={saving} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">{saving ? "Salvando…" : "Salvar alterações"}</button>
        {msg && <span className="text-sm text-muted-foreground">{msg}</span>}
      </div>
    </div>
  );
}
