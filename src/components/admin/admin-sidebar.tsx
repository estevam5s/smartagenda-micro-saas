"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { UserMenu } from "@/components/app/user-menu";
import { BrandMark } from "@/components/auth/brand-mark";
import { LayoutDashboard, Building2, Network, Users, Layers, CreditCard, Receipt, BarChart3, Sparkles, ScrollText, ShieldCheck, Plug, Bell, Smartphone, Settings, Activity, Flag, ArrowLeft } from "lucide-react";
const MODULES = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/empresas", label: "Empresas", icon: Building2 },
  { href: "/admin/franquias", label: "Franquias", icon: Network },
  { href: "/admin/usuarios", label: "Usuários", icon: Users },
  { href: "/admin/planos", label: "Planos", icon: Layers },
  { href: "/admin/assinaturas", label: "Assinaturas", icon: CreditCard },
  { href: "/admin/pagamentos", label: "Pagamentos (Stripe)", icon: Receipt },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/ia", label: "Inteligência Artificial", icon: Sparkles },
  { href: "/admin/logs", label: "Logs", icon: ScrollText },
  { href: "/admin/auditoria", label: "Auditoria", icon: ShieldCheck },
  { href: "/admin/integracoes", label: "Integrações", icon: Plug },
  { href: "/admin/push", label: "Push Notifications", icon: Bell },
  { href: "/admin/apps", label: "Aplicativos", icon: Smartphone },
  { href: "/admin/monitoramento", label: "Monitoramento", icon: Activity },
  { href: "/admin/flags", label: "Feature Flags", icon: Flag },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];
export function AdminSidebar({ profile }: { profile: any }) {
  const pathname = usePathname();
  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3"><span className="text-primary"><BrandMark className="h-6 w-6" /></span><div className="leading-tight"><p className="font-display text-lg font-bold">SmartAgenda</p><p className="text-[11px] text-muted-foreground">Painel Admin</p></div></div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
        {MODULES.map((m) => { const active = m.exact ? pathname === m.href : pathname.startsWith(m.href); return (
          <Link key={m.href} href={m.href} className={cn("flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors", active ? "bg-primary/10 font-semibold text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground")}><m.icon className="h-[18px] w-[18px]" /> {m.label}</Link>
        ); })}
      </nav>
      <div className="border-t border-border p-2"><Link href="/app" className="mb-2 flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-muted-foreground hover:bg-muted"><ArrowLeft className="h-4 w-4" /> Voltar ao app</Link><UserMenu profile={profile} /></div>
    </aside>
  );
}
