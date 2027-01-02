import { requireUser } from "@/lib/data/context";
import { redirect } from "next/navigation";
import { createTenantAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandMark } from "@/components/auth/brand-mark";
import { Store, ArrowRight } from "lucide-react";

export const metadata = { title: "Configurar negócio" };

export default async function OnboardingPage() {
  const { profile } = await requireUser();
  if (profile?.tenant_id) redirect("/app");
  const types = [["barbearia","Barbearia"],["salao","Salão de beleza"],["estetica","Clínica de estética"],["spa","Spa"],["outro","Outro"]];
  return (
    <div className="grid min-h-screen place-items-center bg-background px-6 py-12">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-xl brand-gradient text-white"><BrandMark className="h-7 w-7" /></span>
          <h1 className="font-display text-3xl font-bold">Vamos configurar seu negócio</h1>
          <p className="mt-2 text-sm text-muted-foreground">Crie seu ambiente. Você adiciona equipe e unidades depois.</p>
        </div>
        <form action={createTenantAction} className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-card">
          <div className="space-y-1.5"><Label htmlFor="name">Nome do negócio</Label>
            <div className="relative"><Store className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="name" name="name" placeholder="Ex.: Barbearia do João" className="pl-9" required autoFocus /></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="type">Segmento</Label>
            <select id="type" name="type" className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm">{types.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select>
          </div>
          <Button type="submit" className="h-11 w-full">Criar e começar <ArrowRight className="h-4 w-4" /></Button>
          <p className="text-center text-xs text-muted-foreground">Inclui 14 dias com todos os recursos. Sem cartão.</p>
        </form>
      </div>
    </div>
  );
}
