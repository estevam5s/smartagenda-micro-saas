"use client";
import { useEffect, useState } from "react";
import { requestOtp, verifyOtp, saveProof, hasValidProof, gatewayConfigured } from "@/lib/tfa-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, ShieldCheck, Send } from "lucide-react";
const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "";
export function TwoFactorGate({ email, children }: { email: string; children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [challenge, setChallenge] = useState(""); const [code, setCode] = useState("");
  const [sending, setSending] = useState(false); const [verifying, setVerifying] = useState(false);
  const needs2fa = email === ADMIN_EMAIL && gatewayConfigured();
  useEffect(() => {
    if (!needs2fa || hasValidProof()) { setUnlocked(true); return; }
    (async () => { setSending(true); try { const r = await requestOtp(email); if (r?.challenge) { setChallenge(r.challenge); toast.success("Código enviado no Telegram"); } else setUnlocked(true); } catch { setUnlocked(true); } finally { setSending(false); } })();
  }, [needs2fa, email]);
  async function verify(e: React.FormEvent) {
    e.preventDefault(); setVerifying(true);
    try { const r = await verifyOtp(challenge, code); if (r?.ok && r?.proof) { saveProof(r.proof); setUnlocked(true); toast.success("Acesso liberado"); } else toast.error(r?.error === "expired" ? "Código expirado" : "Código inválido"); }
    catch { toast.error("Erro ao verificar"); } finally { setVerifying(false); }
  }
  if (unlocked) return <>{children}</>;
  return (
    <div className="grid min-h-screen place-items-center bg-background p-6">
      <div className="w-full max-w-sm animate-fade-up text-center">
        <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-xl brand-gradient text-white"><ShieldCheck className="h-6 w-6" /></span>
        <h1 className="font-display text-2xl font-bold">Verificação em duas etapas</h1>
        <p className="mt-1 text-sm text-muted-foreground">Enviamos um código de 6 dígitos no Telegram do administrador.</p>
        <form onSubmit={verify} className="mt-6 space-y-3">
          <Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" inputMode="numeric" className="h-12 text-center text-2xl tracking-[0.5em]" autoFocus />
          <Button type="submit" disabled={verifying || code.length !== 6} className="h-11 w-full">{verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verificar e entrar"}</Button>
        </form>
        <button onClick={async () => { setSending(true); try { const r = await requestOtp(email); if (r?.challenge) { setChallenge(r.challenge); toast.success("Novo código enviado"); } } finally { setSending(false); } }} disabled={sending} className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">{sending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />} Reenviar código</button>
      </div>
    </div>
  );
}
