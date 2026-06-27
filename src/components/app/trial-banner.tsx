import Link from "next/link";
import { Sparkles } from "lucide-react";
export function TrialBanner({ tenant }: { tenant: { plan: string; trial_ends_at: string | null } }) {
  if (tenant.plan !== "free" || !tenant.trial_ends_at) return null;
  const days = Math.ceil((new Date(tenant.trial_ends_at).getTime() - Date.now()) / 86400000);
  if (days <= 0) return (
    <div className="flex items-center justify-center gap-2 bg-primary px-4 py-2 text-center text-xs text-primary-foreground">
      Seu teste terminou. <Link href="/app/billing" className="font-semibold underline">Escolha um plano</Link> para liberar tudo.
    </div>
  );
  return (
    <div className="flex items-center justify-center gap-2 bg-primary/10 px-4 py-2 text-center text-xs text-primary">
      <Sparkles className="h-3.5 w-3.5" /> {days} {days === 1 ? "dia restante" : "dias restantes"} no teste completo.
      <Link href="/app/billing" className="font-semibold underline">Ver planos</Link>
    </div>
  );
}
