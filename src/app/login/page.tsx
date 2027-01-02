"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import AuthExperience from "@/components/auth-experience";

export const dynamic = "force-dynamic";

const HERO = "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1400&q=80"; // agenda/calendário

export default function LoginPage() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}

function Inner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/app";
  const supabase = createClient();
  const [mode, setMode] = useState<"login" | "register">(params.get("mode") === "signup" ? "register" : "login");
  useEffect(() => { if (params.get("mode") === "signup") setMode("register"); }, [params]);

  async function onLogin(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return "E-mail ou senha incorretos.";
    router.push(next); router.refresh();
  }
  async function onRegister({ name, email, password }: { name: string; email: string; password: string }) {
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding` } });
    if (error) return error.message;
    if (data.session) { router.push("/onboarding"); return; }
    return "Conta criada! Confirme seu e-mail para continuar.";
  }
  async function onGoogle() {
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
  }

  return (
    <AuthExperience
      mode={mode}
      appName="SmartAgenda"
      logoSrc="/brand-logo.png"
      siteUrl="/"
      heroImageSrc={HERO}
      heroTagline="Agendamentos online 24/7 para o seu negócio."
      accent="#7c3aed"
      onLogin={onLogin}
      onRegister={onRegister}
      onGoogle={onGoogle}
      onSwitchMode={() => setMode((m) => (m === "login" ? "register" : "login"))}
    />
  );
}
