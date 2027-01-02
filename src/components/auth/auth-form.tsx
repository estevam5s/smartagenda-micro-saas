"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Mail, Lock, User, Sparkles, ArrowRight, Apple } from "lucide-react";

type Mode = "login" | "register" | "forgot" | "magic";
const REDIRECT = (next: string) => `${typeof window !== "undefined" ? window.location.origin : ""}/auth/callback?next=${encodeURIComponent(next)}`;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
    </svg>
  );
}

export function AuthForm() {
  const supabase = createClient();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/app";
  const [mode, setMode] = useState<Mode>("login");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  async function oauth(provider: "google" | "apple") {
    setOauthLoading(provider);
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: REDIRECT(next) } });
    if (error) { toast.error(`Não foi possível conectar com ${provider}. Verifique se o provedor está configurado.`); setOauthLoading(null); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Bem-vindo de volta!"); router.push(next); router.refresh();
      } else if (mode === "register") {
        const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: REDIRECT("/onboarding") } });
        if (error) throw error;
        toast.success("Conta criada! Vamos configurar seu negócio."); router.push("/onboarding"); router.refresh();
      } else if (mode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: REDIRECT(next) } });
        if (error) throw error;
        toast.success("Link mágico enviado! Confira seu e-mail.");
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/confirm?type=recovery` });
        if (error) throw error;
        toast.success("Enviamos as instruções de recuperação."); setMode("login");
      }
    } catch (err: any) { toast.error(err?.message || "Algo deu errado."); } finally { setLoading(false); }
  }

  const titles: Record<Mode, { h: string; s: string }> = {
    login: { h: "Entrar na sua conta", s: "Gerencie sua agenda em qualquer lugar." },
    register: { h: "Criar conta grátis", s: "14 dias com todos os recursos, sem cartão." },
    forgot: { h: "Recuperar senha", s: "Enviaremos um link para redefinir." },
    magic: { h: "Entrar com link mágico", s: "Sem senha. Receba um link no e-mail." },
  };

  return (
    <div className="w-full max-w-sm animate-fade-up">
      <div className="mb-7">
        <h1 className="font-display text-3xl font-bold tracking-tight">{titles[mode].h}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{titles[mode].s}</p>
      </div>
      {mode !== "forgot" && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="ghost" type="button" disabled={!!oauthLoading} onClick={() => oauth("google")} className="h-11">
              {oauthLoading === "google" ? <Loader2 className="h-4 w-4 animate-spin" /> : <><GoogleIcon /> Google</>}
            </Button>
            <Button variant="ghost" type="button" disabled={!!oauthLoading} onClick={() => oauth("apple")} className="h-11">
              {oauthLoading === "apple" ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Apple className="h-[18px] w-[18px]" /> Apple</>}
            </Button>
          </div>
          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /> ou com e-mail <span className="h-px flex-1 bg-border" /></div>
        </>
      )}
      <form onSubmit={submit} className="space-y-3">
        {mode === "register" && <Field icon={<User className="h-4 w-4" />} label="Nome"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" className="pl-9" required /></Field>}
        <Field icon={<Mail className="h-4 w-4" />} label="E-mail"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@negocio.com" className="pl-9" required /></Field>
        {(mode === "login" || mode === "register") && <Field icon={<Lock className="h-4 w-4" />} label="Senha"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="pl-9" minLength={6} required /></Field>}
        {mode === "login" && <div className="flex justify-end"><button type="button" onClick={() => setMode("forgot")} className="text-xs text-primary hover:underline">Esqueceu a senha?</button></div>}
        <Button type="submit" disabled={loading} className="h-11 w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <span className="flex items-center gap-2">{mode === "login" && "Entrar"}{mode === "register" && "Criar conta"}{mode === "magic" && "Enviar link mágico"}{mode === "forgot" && "Enviar instruções"}<ArrowRight className="h-4 w-4" /></span>}
        </Button>
      </form>
      <div className="mt-5 space-y-2 text-center text-sm">
        {mode === "login" && <>
          <button onClick={() => setMode("magic")} className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"><Sparkles className="h-3.5 w-3.5 text-primary" /> Entrar com link mágico</button>
          <p className="text-muted-foreground">Não tem conta? <button onClick={() => setMode("register")} className="font-semibold text-primary hover:underline">Cadastre-se</button></p>
        </>}
        {mode === "register" && <p className="text-muted-foreground">Já tem conta? <button onClick={() => setMode("login")} className="font-semibold text-primary hover:underline">Entrar</button></p>}
        {(mode === "forgot" || mode === "magic") && <button onClick={() => setMode("login")} className="text-muted-foreground hover:text-foreground">← Voltar para o login</button>}
      </div>
    </div>
  );
}

function Field({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="relative"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</span>{children}</div>
    </div>
  );
}
