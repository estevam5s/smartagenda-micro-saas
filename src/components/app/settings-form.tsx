"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile, updateTenant } from "@/app/app/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
export function SettingsForm({ profile, tenant, role }: { profile: any; tenant: any; role: string }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [tName, setTName] = useState(tenant?.name || "");
  const [s1, setS1] = useState(false); const [s2, setS2] = useState(false);
  const canManage = role === "admin";
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-display text-lg font-semibold">Seu perfil</h2>
        <div className="mt-4 space-y-3">
          <div className="space-y-1.5"><Label>Nome</Label><Input value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Telefone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(11) 99999-9999" /></div>
          <div className="flex justify-end"><Button disabled={s1} onClick={async () => { setS1(true); try { await updateProfile(fullName, phone); toast.success("Perfil salvo"); router.refresh(); } catch (e: any) { toast.error(e.message); } finally { setS1(false); } }}>{s1 ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}</Button></div>
        </div>
      </div>
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2"><h2 className="font-display text-lg font-semibold">Negócio</h2><Badge variant="secondary">{role}</Badge></div>
        <div className="mt-4 space-y-3">
          <div className="space-y-1.5"><Label>Nome do negócio</Label><Input value={tName} onChange={(e) => setTName(e.target.value)} disabled={!canManage} /></div>
          {canManage && <div className="flex justify-end"><Button disabled={s2} onClick={async () => { setS2(true); try { await updateTenant(tName); toast.success("Negócio salvo"); router.refresh(); } catch (e: any) { toast.error(e.message); } finally { setS2(false); } }}>{s2 ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}</Button></div>}
        </div>
      </div>
    </div>
  );
}
