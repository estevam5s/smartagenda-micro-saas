"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Lock, KeyRound } from "lucide-react";
export default function ResetPasswordPage() {
  const supabase = createClient();
  const router = useRouter();
  const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState(""); const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return toast.error("As senhas não coincidem.");
    if (password.length < 6) return toast.error("Mínimo de 6 caracteres.");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Senha alterada!"); router.push("/app"); router.refresh();
  }
  return (
    <div className="grid min-h-screen place-items-center bg-background p-6">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 grid h-12 w-12 place-items-center rounded-xl brand-gradient text-white"><KeyRound className="h-5 w-5" /></span>
          <h1 className="font-display text-2xl font-bold">Definir nova senha</h1>
        </div>
        <form onSubmit={submit} className="space-y-3">
          {[["Nova senha", password, setPassword], ["Confirmar senha", confirm, setConfirm]].map(([l, v, s]: any) => (
            <div key={l} className="space-y-1.5"><Label className="text-xs text-muted-foreground">{l}</Label>
              <div className="relative"><Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input type="password" value={v} onChange={(e) => s(e.target.value)} className="pl-9" placeholder="••••••••" required /></div>
            </div>
          ))}
          <Button type="submit" disabled={loading} className="h-11 w-full">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Alterar senha"}</Button>
        </form>
      </div>
    </div>
  );
}
