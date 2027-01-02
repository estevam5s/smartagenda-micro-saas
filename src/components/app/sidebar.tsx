"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { UserMenu } from "@/components/app/user-menu";
import { BrandMark } from "@/components/auth/brand-mark";
import {
  LayoutGrid, CalendarCheck, Users, Scissors, UserCog, Package, ShoppingCart,
  Wallet, Gift, Megaphone, LineChart, Sparkles, Settings, Shield, PanelLeft, LogOut, Home,
} from "lucide-react";

type Tenant = { id: string; name: string; plan: string };

const NAV = [
  { href: "/app", label: "Visão geral", icon: LayoutGrid, exact: true },
  { href: "/app/agenda", label: "Agenda", icon: CalendarCheck },
  { href: "/app/clientes", label: "Clientes", icon: Users },
  { href: "/app/servicos", label: "Serviços", icon: Scissors },
  { href: "/app/profissionais", label: "Profissionais", icon: UserCog },
  { href: "/app/produtos", label: "Produtos & Estoque", icon: Package },
  { href: "/app/vendas", label: "Vendas / Caixa", icon: ShoppingCart },
  { href: "/app/financeiro", label: "Financeiro", icon: Wallet },
  { href: "/app/fidelidade", label: "Fidelidade", icon: Gift },
  { href: "/app/marketing", label: "Marketing", icon: Megaphone },
  { href: "/app/relatorios", label: "Relatórios & BI", icon: LineChart },
  { href: "/app/assistente", label: "Assistente IA", icon: Sparkles },
];

const PLAN_LABEL: Record<string, string> = { free: "Free", starter: "Starter", professional: "Pro", business: "Business", enterprise: "Enterprise" };

export function Sidebar({ profile, tenant, role }: { profile: any; tenant: Tenant; role: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(true);
  const isAdmin = ["admin", "superadmin"].includes(profile?.platform_role);

  if (!open) {
    return (
      <div className="flex h-full w-14 flex-col items-center gap-1 border-r border-border bg-card py-3">
        <button onClick={() => setOpen(true)} className="rounded-md p-2 hover:bg-muted"><PanelLeft className="h-4 w-4" /></button>
        {NAV.slice(0, 8).map((n) => {
          const active = n.exact ? pathname === n.href : pathname.startsWith(n.href);
          return <Link key={n.href} href={n.href} title={n.label} className={cn("rounded-md p-2", active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}><n.icon className="h-4 w-4" /></Link>;
        })}
      </div>
    );
  }

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-card">
      <div className="flex items-center justify-between px-4 py-3">
        <Link href="/app" className="flex items-center gap-2 font-display text-lg font-bold"><span className="text-primary"><BrandMark className="h-6 w-6" /></span> SmartAgenda</Link>
        <button onClick={() => setOpen(false)} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"><PanelLeft className="h-4 w-4" /></button>
      </div>
      <div className="px-3 pb-2">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded bg-primary/10 text-xs font-bold text-primary">{tenant.name.slice(0, 1)}</span>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold leading-tight">{tenant.name}</p><p className="text-[11px] text-muted-foreground">{PLAN_LABEL[tenant.plan]}</p></div>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={cn("flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors", active ? "bg-primary/10 font-semibold text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
              <item.icon className="h-[18px] w-[18px]" /> {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-border p-2">
        {tenant.plan === "free" && (
          <Link href="/app/billing" className="mb-1 flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-xs transition-colors hover:bg-primary/10">
            <Sparkles className="h-4 w-4 text-primary" /><div className="flex-1"><p className="font-semibold">Fazer upgrade</p><p className="text-muted-foreground">Libere app, IA e marketing</p></div>
          </Link>
        )}

        {/* Ações — linhas rotuladas, sem sobreposição no email */}
        <Link href="/app/settings" className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors ${pathname.startsWith("/app/settings") ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
          <Settings className="h-4 w-4" /> Configurações
        </Link>
        <Link href="/" className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <Home className="h-4 w-4" /> Voltar ao site
        </Link>
        {isAdmin && (
          <Link href="/admin" className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-primary transition-colors hover:bg-muted">
            <Shield className="h-4 w-4" /> Painel admin
          </Link>
        )}
        <form action="/auth/signout" method="post">
          <button type="submit" className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive">
            <LogOut className="h-4 w-4" /> Sair
          </button>
        </form>

        {/* Identidade — linha própria */}
        <div className="mt-1 border-t border-border pt-1">
          <UserMenu profile={profile} />
        </div>
      </div>
    </aside>
  );
}
